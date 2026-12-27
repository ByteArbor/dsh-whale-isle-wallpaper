import { mkdir, readdir, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { presetRoot } from './paths'
import { asset } from './media'
import type { MediaFile } from './media'
import { presetMeta } from './manifest'
import type { Preset } from './manifest'
import { presetSources, recordSource } from './sources'
import { downloadSource, interrupted, partialSize, removePartial } from './download'
import type { InstallJob } from './download'

interface PresetStatus {
  id: string
  isVideo: boolean
  bytes: number
  installed: boolean
  bundled: false
  state?: InstallJob['state']
  received?: number
  speed?: number
  error?: string
}

interface Reply {
  status: number
  body: Record<string, string | number | boolean>
}

interface Task extends InstallJob {
  id: string
  meta: Preset
  target: string
}

const jobs = new Map<string, Task>()
const maxActive = 3
let active = 0

export async function installedPreset(meta: Preset): Promise<MediaFile | undefined> {
  const entry = await asset(presetRoot(), meta.file).catch(() => undefined)
  return entry?.size === meta.bytes ? entry : undefined
}

function makeTask(id: string, meta: Preset): Task {
  return {
    id,
    meta,
    target: join(presetRoot(), meta.file),
    state: 'queued',
    received: 0,
    bytes: meta.bytes,
    speed: 0,
    cancelled: false,
    pauseRequested: false,
  }
}

async function restorePartial(id: string, meta: Preset): Promise<void> {
  const job = makeTask(id, meta)
  job.received = await received(job)
  if (job.received && !jobs.has(id)) {
    job.state = 'paused'
    jobs.set(id, job)
  }
}

export async function presetStatuses(): Promise<PresetStatus[]> {
  const files = new Set(await readdir(presetRoot()).catch(() => []))
  const statuses: PresetStatus[] = []
  for (const [id, meta] of await presetMeta()) {
    const status: PresetStatus = {
      id,
      isVideo: meta.isVideo,
      bytes: meta.bytes,
      installed: files.has(meta.file) && !!(await installedPreset(meta)),
      bundled: false,
    }
    if (
      !jobs.has(id) &&
      !status.installed &&
      (files.has(meta.file + '.part') || files.has(meta.file + '.tgz.part'))
    ) {
      await restorePartial(id, meta)
    }
    const job = jobs.get(id)
    if (job) {
      status.state = job.state
      status.received = job.received
      status.speed = job.speed
      if (job.error) status.error = job.error
    }
    statuses.push(status)
  }
  return statuses
}

export function stopInstalls(): void {
  for (const job of jobs.values()) {
    job.pauseRequested = true
    job.child?.kill()
  }
  jobs.clear()
}

async function removePartials(target: string): Promise<void> {
  await removePartial(target + '.part')
  await removePartial(target + '.tgz.part')
}

async function received(job: Task): Promise<number> {
  const direct = await partialSize(job.target + '.part')
  const archive = await partialSize(job.target + '.tgz.part')
  return Math.min(job.bytes, Math.max(direct, archive))
}

async function cancel(job: Task): Promise<boolean> {
  if (job.state === 'verifying' || job.state === 'cancelling') return false
  const waiting = job.state === 'queued' || job.state === 'paused' || job.state === 'error'
  job.cancelled = true
  job.state = 'cancelling'
  job.child?.kill()
  if (waiting) {
    await removePartials(job.target)
    jobs.delete(job.id)
  }
  return true
}

function pause(job: Task): boolean {
  if (job.state === 'queued') {
    job.state = 'paused'
    return true
  }
  if (job.state !== 'downloading') return false
  job.pauseRequested = true
  job.state = 'pausing'
  job.child?.kill()
  return true
}

async function runInstall(job: Task): Promise<void> {
  let failure = 'download-failed'
  try {
    await mkdir(presetRoot(), { recursive: true })
    for (const source of presetSources(job.meta)) {
      if (interrupted(job)) break
      const error = await downloadSource(job, source, job.meta, job.target)
      if (interrupted(job)) break
      recordSource(source, job.meta, !error)
      if (!error) {
        failure = ''
        break
      }
      failure = error
    }
  } catch {
    failure = 'install-failed'
  }

  if (jobs.get(job.id) !== job) return
  job.received = await received(job)
  if (job.cancelled || !failure) {
    await removePartials(job.target)
    jobs.delete(job.id)
    return
  }
  if (job.pauseRequested) {
    job.state = 'paused'
    return
  }
  job.state = 'error'
  job.error = failure
}

function startQueued(): void {
  for (const job of jobs.values()) {
    if (active >= maxActive) break
    if (job.state !== 'queued') continue
    job.state = 'downloading'
    active++
    void runInstall(job).finally(() => {
      active--
      startQueued()
    })
  }
}

async function startInstall(id: string, meta: Preset): Promise<Reply> {
  if (await installedPreset(meta)) return { status: 200, body: { installed: true } }
  if (!meta.bytes || !meta.sha256) return { status: 500, body: { error: 'missing-manifest' } }
  const running = jobs.get(id)
  if (running && running.state !== 'error' && running.state !== 'paused')
    return { status: 200, body: { state: running.state, received: running.received } }
  if (meta.archived && !running) return { status: 410, body: { error: 'archived' } }

  const job = makeTask(id, meta)
  job.received = running?.received ?? 0
  jobs.delete(id)
  jobs.set(id, job)
  startQueued()
  return { status: 202, body: { state: job.state, received: job.received, bytes: job.bytes } }
}

async function removePreset(id: string, meta: Preset): Promise<Reply> {
  const job = jobs.get(id)
  if (job && job.state !== 'error') return { status: 409, body: { error: 'busy' } }
  jobs.delete(id)
  const target = join(presetRoot(), meta.file)
  // Windows may keep the previous playback stream open briefly.
  for (let attempt = 1; attempt <= 20; attempt++) {
    try {
      await rm(target, { force: true })
      break
    } catch {
      if (attempt === 20) return { status: 500, body: { error: 'remove-failed' } }
      await delay(100)
    }
  }
  await removePartials(target)
  return { status: 200, body: { removed: true } }
}

export async function presetAction(id: string, action: string | undefined, method: string): Promise<Reply> {
  const meta = (await presetMeta()).get(id)
  if (!meta) return { status: 404, body: { error: 'not-found' } }
  if (action === 'install' && method === 'POST') return startInstall(id, meta)
  if (!action && method === 'DELETE') return removePreset(id, meta)
  if (method === 'POST') {
    const job = jobs.get(id)
    if (action === 'cancel') return { status: 200, body: { cancelled: job ? await cancel(job) : false } }
    if (action === 'pause') return { status: 200, body: { paused: job ? pause(job) : false } }
    if (action === 'resume') {
      if (job?.state !== 'paused') return { status: 409, body: { error: 'not-paused' } }
      return startInstall(id, meta)
    }
  }
  return { status: 405, body: { error: 'method-not-allowed' } }
}

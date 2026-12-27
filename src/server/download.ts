import { spawn } from 'node:child_process'
import type { ChildProcess } from 'node:child_process'
import { createHash } from 'node:crypto'
import { createReadStream, createWriteStream } from 'node:fs'
import { rename, rm, stat } from 'node:fs/promises'
import { pipeline } from 'node:stream/promises'
import { mediaProxy } from './system'
import type { Preset } from './manifest'
import type { Source } from './sources'

export interface InstallJob {
  state: 'queued' | 'pausing' | 'paused' | 'downloading' | 'cancelling' | 'verifying' | 'error'
  received: number
  bytes: number
  child?: ChildProcess | undefined
  cancelled: boolean
  pauseRequested: boolean
  speed: number
  error?: string
}

export function interrupted(job: InstallJob): boolean {
  return job.cancelled || job.pauseRequested
}

export async function partialSize(file: string): Promise<number> {
  try {
    return (await stat(file)).size
  } catch {
    return 0
  }
}

export async function removePartial(file: string): Promise<void> {
  await rm(file, { force: true }).catch(() => {})
}

function hashFile(path: string): Promise<string> {
  return new Promise<string>((resolveHash, reject) => {
    const hash = createHash('sha256')
    const input = createReadStream(path)
    input.on('error', reject)
    input.on('data', (chunk) => {
      hash.update(chunk)
    })
    input.on('end', () => {
      resolveHash(hash.digest('hex'))
    })
  })
}
function attemptPresetDownload(
  job: InstallJob,
  url: string,
  part: string,
  offset: number,
  proxy: string | undefined,
): Promise<number> {
  return new Promise((resolve) => {
    const args = [
      '-q',
      '--proto',
      '=http,https',
      '--max-filesize',
      String(job.bytes + (part.endsWith('.tgz.part') ? 1048576 : 0)),
      '-sS',
      '-L',
      '--suppress-connect-headers',
      '-A',
      'dsh-whale-isle-wallpaper',
      '--connect-timeout',
      '8',
      '--speed-limit',
      '2048',
      '--speed-time',
      '20',
      '--fail',
      '-o',
      part,
    ]
    if (proxy) args.push('--proxy', proxy)
    // Windows' curl uses Schannel. Its default revocation lookup fails when the
    // revocation service is unreachable (common on domestic networks), even though
    // the certificate chain itself verifies. Keep verification, skip only that lookup.
    if (process.platform === 'win32') args.push('--ssl-no-revoke')
    if (offset > 0) args.push('-C', '-')
    args.push(url)
    let child
    try {
      child = spawn(process.platform === 'win32' ? 'curl.exe' : 'curl', args, {
        stdio: ['ignore', 'ignore', 'pipe'],
        windowsHide: true,
      })
    } catch {
      resolve(-1)
      return
    }
    job.child = child
    // Only the curl exit code is needed, drain its diagnostic stream.
    child.stderr.resume()
    let lastSize = offset
    let lastTime = Date.now()
    const timer = setInterval(() => {
      void stat(part).then(
        (info) => {
          if (job.child !== child) return
          const now = Date.now()
          job.received = Math.min(info.size, job.bytes)
          job.speed = Math.max(0, Math.round(((info.size - lastSize) * 1000) / Math.max(1, now - lastTime)))
          lastSize = info.size
          lastTime = now
        },
        () => {},
      )
    }, 400)
    timer.unref()
    let settled = false
    const settle = (code: number): void => {
      if (settled) return
      settled = true
      clearInterval(timer)
      job.speed = 0
      if (job.child === child) job.child = undefined
      resolve(code)
    }
    child.on('error', () => {
      settle(-1)
    })
    child.on('close', (code) => {
      settle(code ?? -1)
    })
  })
}
async function extractPresetArchive(archive: string, output: string, file: string): Promise<boolean> {
  // `npm pack` stores the singleton wallpaper as package/<id>.<ext>. Windows 10+, macOS and
  // mainstream Linux all ship a tar that understands -xOzf; output goes to stdout so a
  // malformed archive can never write outside our own .part path.
  let child
  try {
    child = spawn(process.platform === 'win32' ? 'tar.exe' : 'tar', ['-xOzf', archive, 'package/' + file], {
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
    })
  } catch {
    return false
  }
  let failed = false
  child.stderr.resume()
  const closed = new Promise<number>((resolve) => {
    child.once('error', () => {
      resolve(-1)
    })
    child.once('close', (code) => {
      resolve(code ?? -1)
    })
  })
  try {
    await pipeline(child.stdout, createWriteStream(output))
  } catch {
    failed = true
    child.kill()
  }
  const code = await closed
  if (
    failed ||
    code !== 0 ||
    !(await stat(output).then(
      (info) => info.isFile() && info.size > 0,
      () => false,
    ))
  ) {
    await removePartial(output)
    return false
  }
  return true
}

async function verifyAndInstall(
  job: InstallJob,
  meta: Preset,
  target: string,
  archive?: string,
): Promise<string | undefined> {
  const part = target + '.part'
  job.state = 'verifying'
  job.received = meta.bytes
  try {
    if (archive) {
      await removePartial(part)
      if (!(await extractPresetArchive(archive, part, meta.file))) return 'archive-unpack-failed'
    }
    if ((await stat(part)).size !== meta.bytes || (await hashFile(part)) !== meta.sha256)
      return 'checksum-failed'
    if (!job.cancelled) await rename(part, target)
    return undefined
  } catch {
    return 'verify-failed'
  } finally {
    if (archive) await removePartial(archive)
  }
}

export async function downloadSource(
  job: InstallJob,
  source: Source,
  meta: Preset,
  target: string,
): Promise<string | undefined> {
  const isArchive = source.kind === 'npm'
  const file = target + (isArchive ? '.tgz.part' : '.part')
  const proxy = await mediaProxy(source.url)
  for (let attempt = 0; attempt < 2; attempt++) {
    let offset = await partialSize(file)
    if (!isArchive && offset >= meta.bytes) {
      await removePartial(file)
      offset = 0
    }
    if (interrupted(job)) return
    job.state = 'downloading'
    job.received = Math.min(offset, meta.bytes)
    const code = await attemptPresetDownload(job, source.url, file, offset, proxy)
    if (interrupted(job)) return
    if (code === 0) {
      const error = await verifyAndInstall(job, meta, target, isArchive ? file : undefined)
      if (error) {
        await removePartial(target + '.part')
        job.received = 0
      }
      return error
    }
    if (code === 33 || code === 63) {
      await removePartial(file)
      if (offset && attempt === 0) continue
      return code === 33 ? 'server-range' : 'checksum-failed'
    }
    if (![5, 6, 7, 18, 22, 28, 35, 52, 55, 56, 92].includes(code)) break
  }
  return isArchive ? 'npm-download-failed' : 'download-failed'
}

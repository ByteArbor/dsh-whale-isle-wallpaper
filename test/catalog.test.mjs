import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { createServer } from 'node:http'
import { copyFile, mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { setTimeout as delay } from 'node:timers/promises'

const thumbnail = await readFile('test/photo.webp')
const hash = (data) => createHash('sha256').update(data).digest('hex')
const thumbnailSha256 = hash(thumbnail)
const media = new Map()
function entry(id) {
  const bytes = Buffer.alloc(128 * 1024, id)
  media.set(id + '.jpg', bytes)
  return {
    id,
    name: { zh: '测试' + id, en: 'Sample ' + id },
    type: 'image',
    category: 'scenery',
    downloads: 1,
    width: 1920,
    height: 1080,
    publishedAt: '2026-12-27',
    file: id + '.jpg',
    release: true,
    bytes: bytes.length,
    sha256: hash(bytes),
    thumbnailBytes: thumbnail.length,
    thumbnailSha256,
    thumbnail: id + '-' + thumbnailSha256.slice(0, 12) + '.webp',
  }
}

async function listen(t, handler) {
  const server = createServer(handler)
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  t.after(() => {
    server.closeAllConnections()
    server.close()
  })
  return 'http://127.0.0.1:' + server.address().port + '/'
}

async function environment(t, wallpapers, source) {
  const dir = await mkdtemp(join(tmpdir(), 'whale-online-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const presets = join(dir, 'presets')
  const cache = join(dir, 'catalog')
  await mkdir(presets)
  const lib = join(dir, 'plugin.mjs')
  await copyFile('lib/index.js', lib)
  await writeFile(join(dir, 'catalog.json'), JSON.stringify({ schemaVersion: 1, revision: 1, wallpapers }))
  const base = await listen(t, source)
  const env = {
    DSH_WHALE_PRESET_DIR: presets,
    DSH_WHALE_CATALOG_DIR: cache,
    DSH_WHALE_CATALOG_BASE: base,
    DSH_WHALE_MEDIA_BASE: base,
    DSH_WHALE_MEDIA_MIRRORS: 'off',
    DSH_WHALE_STATIC_BASE: base,
    NO_PROXY: 'localhost,127.0.0.1',
  }
  for (const [key, value] of Object.entries(env)) {
    const old = process.env[key]
    process.env[key] = value
    t.after(() => {
      if (old === undefined) delete process.env[key]
      else process.env[key] = old
    })
  }
  let startup = 0
  async function start() {
    const plugin = await import(pathToFileURL(lib).href + '?instance=' + startup++)
    let handler
    plugin.apply({
      effect: (fn) => t.after(fn()),
      webServer: {
        register: (route) => {
          handler = route.handler
        },
      },
    })
    const host = await listen(t, handler)
    return (path, method = 'GET') => fetch(host + 'whale-gallery/' + path, { method })
  }
  return { presets, cache, start, base }
}

async function until(read) {
  for (let n = 0; n < 120; n++) {
    const value = await read()
    if (value) return value
    await delay(50)
  }
  throw new Error('Timed out waiting for state')
}

test('online catalog is validated, cached and recovered without losing installed wallpapers', async (t) => {
  const first = entry('first')
  const second = { ...entry('second'), publishedAt: '2026-12-27T15:58:36.500Z' }
  const revision2 = { schemaVersion: 1, revision: 2, wallpapers: [first, second] }
  let remote = revision2
  let calls = 0
  let thumbs = 0
  let badThumbnail = false
  const { presets, cache, start, base } = await environment(t, [first], async (req, res) => {
    if (req.url === '/catalog.json') {
      calls++
      await delay(60)
      res.end(JSON.stringify(remote))
    } else if (req.url === '/thumbnails/' + second.thumbnail) {
      thumbs++
      res.end(badThumbnail ? Buffer.alloc(thumbnail.length) : thumbnail)
    } else if (req.url === '/second.jpg') res.end(media.get(second.file))
    else res.writeHead(404).end()
  })
  const request = await start()
  const local = async (client = request) => (await client('catalog')).json()
  const refresh = (automatic = false) => request('catalog/refresh' + (automatic ? '?auto=1' : ''), 'POST')
  assert.equal((await local()).catalog.revision, 1)
  assert.equal(calls, 0)
  const responses = await Promise.all([refresh(true), refresh(true)])
  for (const response of responses) assert.equal((await response.json()).catalog.revision, 2)
  await refresh(true)
  assert.equal(calls, 1)
  const statuses = async () => (await (await request('presets')).json()).presets
  assert.equal((await statuses()).length, 2)
  assert.equal((await request('presets/second/install', 'POST')).status, 202)
  await until(async () => (await statuses()).find((row) => row.id === 'second')?.installed)
  assert.deepEqual(await readFile(join(presets, second.file)), media.get(second.file))
  const thumb = 'thumbnail/second?v=' + thumbnailSha256
  const fetched = await Promise.all([request(thumb), request(thumb)])
  for (const response of fetched) assert.deepEqual(Buffer.from(await response.arrayBuffer()), thumbnail)
  assert.equal(thumbs, 1)
  await request(thumb)
  assert.equal(thumbs, 1)
  assert.equal((await request('thumbnail/second?v=old')).status, 404)
  await writeFile(join(cache, 'thumbnails', second.thumbnail), 'invalid')
  badThumbnail = true
  assert.equal((await request(thumb)).status, 404)
  badThumbnail = false
  assert.equal((await request(thumb)).status, 200)
  const saved = await readFile(join(cache, 'current.json'))
  for (const broken of [
    { ...revision2, revision: 1 },
    { ...revision2, schemaVersion: 2, revision: 3 },
    { ...revision2, wallpapers: [first] },
    { ...revision2, revision: 3, wallpapers: [first, first] },
    ...[
      { file: '../bad.jpg' },
      { url: 'https://invalid.test/' },
      { name: { zh: '<tag>', en: 'bad' } },
      { sha256: '0'.repeat(64) },
      { release: false },
      { thumbnail: 'other.webp' },
      { publishedAt: '2026-02-30' },
      { publishedAt: '2026-02-30T10:00:00.000Z' },
      { publishedAt: '2026-12-27T10:00:00' },
    ].map((change) => ({ ...revision2, revision: 3, wallpapers: [first, { ...second, ...change }] })),
  ]) {
    remote = broken
    assert.equal((await refresh()).status, 503)
  }
  process.env.DSH_WHALE_CATALOG_BASE = base + 'offline/'
  assert.equal((await refresh()).status, 503)
  assert.deepEqual(await readFile(join(cache, 'current.json')), saved)
  process.env.DSH_WHALE_CATALOG_BASE = base + 'offline/,' + base
  remote = { schemaVersion: 1, revision: 3, wallpapers: [first] }
  assert.equal((await refresh()).status, 200)
  const restarted = await start()
  assert.deepEqual((await local(restarted)).archived, [second])
  assert.equal((await restarted('preset/second')).status, 200)
  assert.equal((await restarted('presets/second', 'DELETE')).status, 200)
  assert.equal((await restarted('presets/second/install', 'POST')).status, 410)
  await writeFile(join(cache, 'current.json'), 'corrupt')
  assert.equal((await local(await start())).catalog.revision, 2)
  await writeFile(join(cache, 'previous.json'), 'corrupt')
  assert.equal((await local(await start())).catalog.revision, 1)
})

test('three installs run concurrently, pause retains partial bytes, range fallback and cancel release slots', async (t) => {
  const rows = ['a', 'b', 'c', 'd', 'e', 'f'].map(entry)
  let busy = 0
  let peak = 0
  const calls = []
  const { presets, start } = await environment(t, rows, (req, res) => {
    const file = req.url.slice(1)
    const body = media.get(file)
    const range = req.headers.range
    calls.push({ file, range })
    if (file === 'f.jpg' && calls.filter((call) => call.file === file).length === 1) {
      res.writeHead(503).end()
      return
    }
    if (file === 'e.jpg' || file === 'f.jpg') {
      res.writeHead(200, { 'Content-Length': body.length })
      res.end(body)
      return
    }
    if (range) {
      const offset = Number(range.match(/\d+/)[0])
      res.writeHead(206, {
        'Content-Range': 'bytes ' + offset + '-' + (body.length - 1) + '/' + body.length,
        'Content-Length': body.length - offset,
      })
      res.end(body.subarray(offset))
      return
    }
    busy++
    peak = Math.max(peak, busy)
    res.on('close', () => busy--)
    res.writeHead(200, { 'Content-Length': body.length })
    res.write(body.subarray(0, 65536))
  })
  const request = await start()
  const action = (id, verb) => request('presets/' + id + '/' + verb, 'POST')
  const state = async (id) => (await (await request('presets')).json()).presets.find((e) => e.id === id)
  for (const id of ['a', 'b', 'c', 'd']) assert.equal((await action(id, 'install')).status, 202)
  assert.equal((await action('a', 'install')).status, 200)
  await until(async () => (await state('a')).speed > 0 && busy === 3)
  assert.equal((await state('d')).state, 'queued')
  assert.equal((await action('a', 'pause')).status, 200)
  await until(
    async () => (await state('a')).state === 'paused' && calls.some((call) => call.file === 'd.jpg'),
  )
  const bytes = (await stat(join(presets, 'a.jpg.part'))).size
  assert.ok(bytes > 0)
  assert.equal((await state('a')).received, bytes)
  assert.equal((await action('a', 'resume')).status, 202)
  assert.equal((await state('a')).state, 'queued')
  await action('b', 'cancel')
  await until(async () => (await state('a')).installed)
  assert.equal(calls.find((c) => c.file === 'a.jpg' && c.range).range, 'bytes=' + bytes + '-')
  assert.deepEqual(await readFile(join(presets, 'a.jpg')), media.get('a.jpg'))
  await assert.rejects(stat(join(presets, 'b.jpg.part')))
  assert.equal(peak, 3)
  await action('c', 'pause')
  await until(async () => (await state('c')).state === 'paused')
  await action('c', 'cancel')
  await action('d', 'cancel')
  await assert.rejects(stat(join(presets, 'c.jpg.part')))
  await writeFile(join(presets, 'e.jpg.part'), media.get('e.jpg').subarray(0, 300))
  const reopened = await start()
  const restored = (await (await reopened('presets')).json()).presets.find((row) => row.id === 'e')
  assert.equal(restored.state, 'paused')
  assert.equal(restored.received, 300)
  await action('e', 'install')
  await until(async () => (await state('e')).installed)
  assert.deepEqual(
    calls.filter((c) => c.file === 'e.jpg').map((c) => c.range),
    ['bytes=300-', undefined],
  )
  await action('f', 'install')
  await until(async () => (await state('f')).installed)
  assert.equal(calls.filter((c) => c.file === 'f.jpg').length, 2)
})

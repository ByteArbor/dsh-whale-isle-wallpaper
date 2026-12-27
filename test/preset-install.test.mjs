import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { createHash } from 'node:crypto'
import { execFile } from 'node:child_process'
import { cp, mkdir, mkdtemp, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { promisify } from 'node:util'

const videoIds = [
  'anime-girl',
  'fat-fish',
  'deepseek-q',
  'cartoon-3d',
  'anime',
  'kitten',
  'anime-girl-2',
  'genshin-blade',
  'genshin-purple',
  'vocaloid',
]
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

test('preset videos install into plugin data, verify, stream locally and uninstall', async (t) => {
  const media = await readFile('test/clip.mp4')
  const digest = createHash('sha256').update(media).digest('hex')
  const staticMedia = await readFile('test/photo.webp')
  const staticDigest = createHash('sha256').update(staticMedia).digest('hex')
  const work = await mkdtemp(join(tmpdir(), 'whale-preset-install-'))
  t.after(() => rm(work, { recursive: true, force: true }))

  // Mirror the npm layout: host code and static assets exist, preset videos do not.
  const libDir = join(work, 'package', 'lib')
  await mkdir(libDir, { recursive: true })
  await cp('package.json', join(work, 'package', 'package.json'))
  await cp('lib/assets', join(libDir, 'assets'), { recursive: true })
  await cp('lib/index.js', join(libDir, 'index.js'))
  for (const name of await readdir(join(libDir, 'assets')))
    if (name.endsWith('.mp4') && !name.startsWith('background.')) await rm(join(libDir, 'assets', name))
  const npmRoot = join(work, 'npm-media')
  await mkdir(join(npmRoot, 'package'), { recursive: true })
  await writeFile(join(npmRoot, 'package', 'anime-girl.mp4'), media)
  const npmArchive = join(work, 'media-package.tgz')
  await promisify(execFile)(
    process.platform === 'win32' ? 'tar.exe' : 'tar',
    ['-czf', npmArchive, '-C', npmRoot, 'package'],
    { windowsHide: true },
  )
  const npmArchiveBytes = await readFile(npmArchive)
  await writeFile(
    join(libDir, 'preset-meta.json'),
    JSON.stringify({
      ...Object.fromEntries(
        videoIds.map((id) => [
          id,
          {
            file: id + '.mp4',
            isVideo: true,
            bytes: media.length,
            sha256: digest,
            ...(id === 'anime-girl' ? { npm: { package: 'dsh-test-media', version: '1.0.0' } } : {}),
          },
        ]),
      ),
      deepseek: {
        file: 'deepseek.jpg',
        isVideo: false,
        bytes: staticMedia.length,
        sha256: staticDigest,
      },
      'release-static': {
        file: 'release-static.jpg',
        isVideo: false,
        bytes: staticMedia.length,
        sha256: staticDigest,
        release: true,
      },
    }),
  )

  const presetDir = join(work, 'data', 'presets')
  process.env.DSH_WHALE_PRESET_DIR = presetDir
  delete process.env.DSH_WHALE_MEDIA_PROXY
  process.env.NO_PROXY = '127.0.0.1,localhost'

  let mode = 'ok'
  let slowResponse
  let slowRequests = 0
  let npmRequests = 0
  const mediaServer = createServer((req, res) => {
    const url = req.url ?? ''
    if (url === '/npm-media/dsh-test-media/-/dsh-test-media-1.0.0.tgz') {
      npmRequests++
      if (mode === 'npm-fail') {
        res.writeHead(503).end()
        return
      }
      res.writeHead(200, {
        'Content-Type': 'application/gzip',
        'Content-Length': npmArchiveBytes.length,
      })
      res.end(npmArchiveBytes)
      return
    }
    const isMirror = url.startsWith('/mirror/')
    const pathname = isMirror ? new URL(url.slice('/mirror/'.length)).pathname : url
    if (pathname === '/static/deepseek.jpg') {
      if (mode === 'primary-fail' && !isMirror) {
        res.writeHead(503).end()
        return
      }
      res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Content-Length': staticMedia.length })
      res.end(staticMedia)
      return
    }
    if (pathname === '/media/release-static.jpg') {
      res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Content-Length': staticMedia.length })
      res.end(staticMedia)
      return
    }
    if (!/^\/media\/[a-z0-9-]+\.mp4$/.test(pathname)) {
      res.writeHead(404).end()
      return
    }
    if (mode === 'primary-fail' && !isMirror) {
      res.writeHead(503).end()
      return
    }
    if (mode === 'slow') {
      slowRequests++
      res.writeHead(200, { 'Content-Type': 'video/mp4', 'Content-Length': media.length })
      res.write(media.subarray(0, 512))
      slowResponse = res
      res.on('close', () => {
        if (slowResponse === res) slowResponse = undefined
      })
      return
    }
    const payload =
      mode === 'corrupt' ? Buffer.concat([Buffer.from([media[0] ^ 0xff]), media.subarray(1)]) : media
    res.writeHead(200, { 'Content-Type': 'video/mp4', 'Content-Length': payload.length })
    res.end(payload)
  })
  await new Promise((resolve) => mediaServer.listen(0, '127.0.0.1', resolve))
  t.after(() => {
    slowResponse?.destroy()
    mediaServer.close()
  })
  const mediaHost = 'http://127.0.0.1:' + String(mediaServer.address().port)
  process.env.DSH_WHALE_MEDIA_BASE = mediaHost + '/media/'
  process.env.DSH_WHALE_STATIC_BASE = mediaHost + '/static/'
  process.env.DSH_WHALE_MEDIA_MIRRORS =
    'http://127.0.0.1:' + String(mediaServer.address().port) + '/mirror/'
  process.env.DSH_WHALE_MEDIA_NPM_BASE = 'off'
  process.env.DSH_WHALE_MEDIA_REGION = 'cn'

  const plugin = await import(pathToFileURL(join(libDir, 'index.js')).href)
  let registration
  plugin.apply({
    effect: (fn) => fn(),
    webServer: {
      register: (config) => {
        registration = config
        return () => {}
      },
    },
  })
  const hostServer = createServer((req, res) => void registration.handler(req, res))
  await new Promise((resolve) => hostServer.listen(0, '127.0.0.1', resolve))
  t.after(() => hostServer.close())
  const base = 'http://127.0.0.1:' + String(hostServer.address().port)

  const status = async (id) => {
    const response = await fetch(base + '/whale-gallery/presets')
    assert.equal(response.status, 200)
    const body = await response.json()
    return body.presets.find((preset) => preset.id === id)
  }
  const waitFor = async (predicate, label) => {
    for (let i = 0; i < 120; i++) {
      const value = await predicate()
      if (value) return value
      await wait(100)
    }
    throw new Error('Timed out waiting for ' + label)
  }

  let deepseek = await status('deepseek')
  assert.deepEqual(
    [deepseek.installed, deepseek.bundled, deepseek.isVideo, deepseek.bytes, deepseek.state],
    [false, false, false, staticMedia.length, undefined],
  )
  assert.equal((await fetch(base + '/whale-gallery/preset/deepseek', { method: 'HEAD' })).status, 404)
  // Static and dynamic wallpapers both download online and verify against the manifest.
  let response = await fetch(base + '/whale-gallery/presets/deepseek/install', { method: 'POST' })
  assert.equal(response.status, 202)
  deepseek = await waitFor(async () => {
    const value = await status('deepseek')
    return value.installed && !value.state ? value : undefined
  }, 'deepseek installed')
  const installedStatic = join(presetDir, 'deepseek.jpg')
  assert.equal((await stat(installedStatic)).size, staticMedia.length)
  assert.equal(
    createHash('sha256')
      .update(await readFile(installedStatic))
      .digest('hex'),
    staticDigest,
  )
  response = await fetch(base + '/whale-gallery/preset/deepseek', { headers: { Range: 'bytes=0-3' } })
  assert.equal(response.status, 206)
  assert.equal(response.headers.get('content-type'), 'image/jpeg')
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), staticMedia.subarray(0, 4))
  response = await fetch(base + '/whale-gallery/presets/deepseek', { method: 'DELETE' })
  assert.equal(response.status, 200)
  await assert.rejects(stat(installedStatic))
  assert.deepEqual(
    [(await status('deepseek')).installed, (await status('deepseek')).bundled],
    [false, false],
  )

  // Static presets marked release: true live in the media Release (same host as the videos)
  // unless an explicit static mirror is configured.
  delete process.env.DSH_WHALE_STATIC_BASE
  try {
    response = await fetch(base + '/whale-gallery/presets/release-static/install', {
      method: 'POST',
    })
    assert.equal(response.status, 202)
    const releaseStatic = await waitFor(async () => {
      const value = await status('release-static')
      return value.installed && !value.state ? value : undefined
    }, 'release-hosted static installed')
    assert.equal(releaseStatic.isVideo, false)
    const installedReleaseStatic = join(presetDir, 'release-static.jpg')
    assert.equal((await stat(installedReleaseStatic)).size, staticMedia.length)
    assert.equal(
      createHash('sha256')
        .update(await readFile(installedReleaseStatic))
        .digest('hex'),
      staticDigest,
    )
    response = await fetch(base + '/whale-gallery/presets/release-static', { method: 'DELETE' })
    assert.equal(response.status, 200)
    await assert.rejects(stat(installedReleaseStatic))
  } finally {
    process.env.DSH_WHALE_STATIC_BASE = mediaHost + '/static/'
  }

  let girl = await status('anime-girl')
  assert.deepEqual(
    [girl.installed, girl.bundled, girl.isVideo, girl.bytes, girl.state],
    [false, false, true, media.length, undefined],
  )
  assert.equal((await fetch(base + '/whale-gallery/preset/anime-girl', { method: 'HEAD' })).status, 404)

  // Install from the mock Release source.
  response = await fetch(base + '/whale-gallery/presets/anime-girl/install', {
    method: 'POST',
  })
  assert.equal(response.status, 202)
  girl = await waitFor(async () => {
    const value = await status('anime-girl')
    return value.installed && !value.state ? value : undefined
  }, 'anime-girl installed')
  assert.equal(girl.state, undefined)
  const installedFile = join(presetDir, 'anime-girl.mp4')
  assert.equal((await stat(installedFile)).size, media.length)
  assert.equal(
    createHash('sha256')
      .update(await readFile(installedFile))
      .digest('hex'),
    digest,
  )

  // Range streaming comes from the local installed file.
  response = await fetch(base + '/whale-gallery/preset/anime-girl', {
    headers: { Range: 'bytes=0-11' },
  })
  assert.equal(response.status, 206)
  assert.equal(response.headers.get('content-range'), 'bytes 0-11/' + String(media.length))
  assert.equal(response.headers.get('content-type'), 'video/mp4')
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), media.subarray(0, 12))
  assert.equal((await fetch(base + '/whale-gallery/preset/anime-girl', { method: 'HEAD' })).status, 200)

  // Removing the installed copy frees the file and stops serving it.
  response = await fetch(base + '/whale-gallery/presets/anime-girl', { method: 'DELETE' })
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { removed: true })
  assert.equal((await status('anime-girl')).installed, false)
  await assert.rejects(stat(installedFile))
  assert.equal((await fetch(base + '/whale-gallery/preset/anime-girl', { method: 'HEAD' })).status, 404)
  // A corrupted download never becomes installed and leaves no partial file; retry succeeds.
  mode = 'corrupt'
  response = await fetch(base + '/whale-gallery/presets/kitten/install', { method: 'POST' })
  assert.equal(response.status, 202)
  let kitten = await waitFor(async () => {
    const value = await status('kitten')
    return value.state === 'error' ? value : undefined
  }, 'checksum failure')
  assert.equal(kitten.error, 'checksum-failed')
  assert.equal(kitten.installed, false)
  await assert.rejects(stat(join(presetDir, 'kitten.mp4')))
  await assert.rejects(stat(join(presetDir, 'kitten.mp4.part')))
  mode = 'ok'
  response = await fetch(base + '/whale-gallery/presets/kitten/install', { method: 'POST' })
  assert.equal(response.status, 202)
  kitten = await waitFor(async () => {
    const value = await status('kitten')
    return value.installed ? value : undefined
  }, 'kitten retry')
  assert.equal(kitten.installed, true)

  // A failing primary source falls back to the configured mirror, then verifies as usual.
  mode = 'primary-fail'
  response = await fetch(base + '/whale-gallery/presets/fat-fish/install', { method: 'POST' })
  assert.equal(response.status, 202)
  const fatFish = await waitFor(async () => {
    const value = await status('fat-fish')
    return value.installed && !value.state ? value : undefined
  }, 'fat-fish installed from the mirror')
  assert.equal(fatFish.installed, true)
  assert.equal((await stat(join(presetDir, 'fat-fish.mp4'))).size, media.length)
  mode = 'ok'

  // Two windows installing the same wallpaper must share one cancellable download.
  mode = 'slow'
  const installUrl = base + '/whale-gallery/presets/vocaloid/install'
  const installs = await Promise.all([
    fetch(installUrl, { method: 'POST' }),
    fetch(installUrl, { method: 'POST' }),
  ])
  assert.deepEqual(installs.map((item) => item.status).sort(), [200, 202])
  const downloading = await waitFor(async () => {
    const value = await status('vocaloid')
    return value.state === 'downloading' && slowResponse ? value : undefined
  }, 'vocaloid downloading')
  assert.equal(downloading.installed, false)
  response = await fetch(base + '/whale-gallery/presets/vocaloid/cancel', { method: 'POST' })
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { cancelled: true })
  const cancelled = await waitFor(async () => {
    const value = await status('vocaloid')
    return !value.state ? value : undefined
  }, 'vocaloid cancelled')
  assert.equal(cancelled.installed, false)
  assert.equal(slowRequests, 1)
  await assert.rejects(stat(join(presetDir, 'vocaloid.mp4.part')))

  assert.equal((await fetch(base + '/whale-gallery/presets/anime/install', { method: 'GET' })).status, 405)
  assert.equal(
    (await fetch(base + '/whale-gallery/presets/not-a-preset/install', { method: 'POST' })).status,
    404,
  )

  // The npmmirror channel is preferred: download the versioned npm tarball, unpack only
  // package/<id>.mp4, then apply the same size and SHA-256 verification as GitHub assets.
  mode = 'ok'
  process.env.DSH_WHALE_MEDIA_NPM_BASE =
    'http://127.0.0.1:' + String(mediaServer.address().port) + '/npm-media/'
  const npmBefore = npmRequests
  response = await fetch(base + '/whale-gallery/presets/anime-girl/install', { method: 'POST' })
  assert.equal(response.status, 202)
  const npmGirl = await waitFor(async () => {
    const value = await status('anime-girl')
    return value.installed && !value.state ? value : undefined
  }, 'anime-girl installed from npmmirror tarball')
  assert.equal(npmGirl.installed, true)
  assert.ok(npmRequests > npmBefore, 'npmmirror tarball should be requested')
  assert.equal((await stat(installedFile)).size, media.length)
  assert.equal(
    createHash('sha256')
      .update(await readFile(installedFile))
      .digest('hex'),
    digest,
  )
  await assert.rejects(stat(join(presetDir, 'anime-girl.mp4.part')))
  await assert.rejects(stat(join(presetDir, 'anime-girl.mp4.tgz.part')))
  response = await fetch(base + '/whale-gallery/presets/anime-girl', { method: 'DELETE' })
  assert.equal(response.status, 200)

  // Outside mainland China the GitHub asset is preferred; npmmirror stays a fallback.
  process.env.DSH_WHALE_MEDIA_REGION = 'global'
  const npmBeforeGlobal = npmRequests
  response = await fetch(base + '/whale-gallery/presets/anime-girl/install', { method: 'POST' })
  assert.equal(response.status, 202)
  const globalGirl = await waitFor(async () => {
    const value = await status('anime-girl')
    return value.installed && !value.state ? value : undefined
  }, 'anime-girl installed from GitHub for global region')
  assert.equal(globalGirl.installed, true)
  assert.equal(npmRequests, npmBeforeGlobal, 'global region should not request npmmirror first')
  assert.equal((await stat(installedFile)).size, media.length)
  response = await fetch(base + '/whale-gallery/presets/anime-girl', { method: 'DELETE' })
  assert.equal(response.status, 200)
})

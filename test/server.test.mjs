import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'node:http'

const presetMeta = JSON.parse(await readFile('preset-meta.json', 'utf8'))
const presetCount = Object.keys(presetMeta).length

test('Steam scan reads Workshop videos, project covers and monitor overrides', async (t) => {
  const { scan } = await import('../lib/index.js')
  const root = await mkdtemp(join(tmpdir(), 'whale-steam-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const engine = join(root, 'steamapps/common/wallpaper_engine')
  const workshop = join(root, 'steamapps/workshop/content/431960/123')
  const cover = join(engine, 'projects/myprojects/cover')
  const app = join(engine, 'projects/defaultprojects/application')
  for (const dir of [workshop, cover, app]) await mkdir(dir, { recursive: true })

  const project = join(workshop, 'project.json')
  const settings = { wproperties: { [project]: { Monitor0: { schemecolor: '0 0.5 1' } } } }
  await writeFile(join(engine, 'config.json'), JSON.stringify({ user: settings }))
  const video = { title: 'Ocean', type: 'video', file: 'clip.mp4', general: { schemecolor: '#123456' } }
  await writeFile(project, JSON.stringify(video))
  await writeFile(join(workshop, 'clip.mp4'), 'video')
  await writeFile(join(workshop, 'preview.jpg'), 'image')
  await writeFile(join(cover, 'project.json'), JSON.stringify({ general: { schemecolor: '#abcdef' } }))
  await writeFile(join(cover, 'preview.jpg'), 'image')
  await writeFile(join(app, 'project.json'), JSON.stringify({ type: 'application' }))
  await writeFile(join(app, 'preview.jpg'), 'image')

  const inventory = await scan([root])
  assert.equal(inventory.size, 2)
  const rows = [...inventory.values()].map((entry) => entry.row)
  const ocean = rows.find((row) => row.title === 'Ocean')
  assert.match(ocean.id, /^[a-f0-9]{32}$/)
  assert.deepEqual(
    [ocean.kind, ocean.category, ocean.scheme, ocean.hasPreview, ocean.ext, ocean.bytes],
    ['视频', '创意工坊', '#0080ff', true, '.mp4', 5],
  )
  const picture = rows.find((row) => row.title === 'cover')
  assert.deepEqual([picture.kind, picture.category, picture.scheme], ['工程封面', '我的项目', '#abcdef'])
})

test('wallpapers are downloaded online instead of bundled locally', async () => {
  const assets = await readdir('lib/assets')
  const entries = Object.values(presetMeta)
  assert.equal(assets.filter((name) => /-sm\.[a-f0-9]{12}\.webp$/.test(name)).length, presetCount)
  // Only the UI background video is bundled; every wallpaper full-size asset is online-only.
  const videos = assets.filter((name) => /\.[a-f0-9]{12}\.mp4$/.test(name))
  assert.equal(videos.length, 1)
  assert.match(videos[0], /^background\./)
  assert.equal(assets.filter((name) => /\.(?:jpe?g|png)$/i.test(name)).length, 0)
  assert.ok(entries.every((entry) => typeof entry.file === 'string' && typeof entry.sha256 === 'string'))
  for (const name of await readdir('art'))
    assert.equal(
      entries.some((entry) => entry.file === name),
      false,
      name,
    )
  for (const entry of entries)
    assert.equal(
      assets.some(
        (name) =>
          name.startsWith(entry.file + '.') || name.startsWith(entry.file.replace(/\.\w+$/, '') + '.'),
      ),
      false,
      entry.file,
    )
  for (const legacy of ['whale', 'coast', 'mist', 'orbit', 'aurora', 'gate', 'jelly', 'desert'])
    assert.equal(
      assets.some((name) => name.startsWith(legacy + '.') || name.startsWith(legacy + '-sm.')),
      false,
      legacy,
    )
})

test('the local plugin exposes only the UI background until wallpapers are installed online', async (t) => {
  const work = await mkdtemp(join(tmpdir(), 'whale-server-status-'))
  const previousPresetDir = process.env.DSH_WHALE_PRESET_DIR
  process.env.DSH_WHALE_PRESET_DIR = join(work, 'presets')
  t.after(async () => {
    if (previousPresetDir === undefined) delete process.env.DSH_WHALE_PRESET_DIR
    else process.env.DSH_WHALE_PRESET_DIR = previousPresetDir
    await rm(work, { recursive: true, force: true })
  })
  const plugin = await import('../lib/index.js')
  assert.equal(plugin.name, 'whale-gallery')
  assert.deepEqual(plugin.inject, ['webServer'])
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
  assert.equal(registration.kind, 'prefix')
  assert.equal(registration.path, '/whale-gallery')
  assert.equal(registration.auth, 'required')
  const server = createServer((req, res) => void registration.handler(req, res))
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  t.after(() => server.close())
  const url = 'http://127.0.0.1:' + server.address().port
  const ids = Object.keys(presetMeta)
  const presets = await (await fetch(url + '/whale-gallery/presets')).json()
  assert.equal(presets.presets.length, ids.length)
  assert.ok(presets.presets.every((preset) => preset.installed === false && preset.bundled === false))
  assert.deepEqual(presets.presets.map((preset) => preset.id).sort(), [...ids].sort())
  for (const id of ids)
    assert.equal((await fetch(url + '/whale-gallery/preset/' + id, { method: 'HEAD' })).status, 404, id)
  const background = await fetch(url + '/whale-gallery/background.mp4', { method: 'HEAD' })
  assert.equal(background.status, 200)
  assert.ok(Number(background.headers.get('content-length')) > 1000000)
  assert.equal(background.headers.get('accept-ranges'), 'bytes')
  assert.equal((await fetch(url + '/whale-gallery/preset/not-a-preset')).status, 404)
  const fonts = await fetch(url + '/whale-gallery/fonts')
  assert.equal(fonts.status, 200)
  const fontBody = await fonts.json()
  assert.ok(Array.isArray(fontBody.fonts))
})

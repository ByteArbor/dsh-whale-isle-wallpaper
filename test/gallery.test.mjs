import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile, readdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { chromium } from 'playwright-core'
import { createServer } from 'node:http'

test('bundled presets replace legacy wallpapers', async () => {
  const assets = await readdir('lib/assets')
  assert.equal(assets.filter((name) => /-sm\.[a-f0-9]{12}\.webp$/.test(name)).length, 11)
  // The popup backdrop is always bundled; the ten preset videos are Release assets and
  // may be absent from a source checkout (npm installs download them on demand).
  const videos = assets.filter((name) => /\.[a-f0-9]{12}\.mp4$/.test(name)).length
  assert.ok(videos === 11 || videos === 1, 'backdrop plus optional preset videos')
  assert.equal(assets.filter((name) => /\.[a-f0-9]{12}\.jpg$/.test(name)).length, 1)
  for (const legacy of ['whale', 'coast', 'mist', 'orbit', 'aurora', 'gate', 'jelly', 'desert'])
    assert.equal(
      assets.some((name) => name.startsWith(legacy + '.') || name.startsWith(legacy + '-sm.')),
      false,
      legacy,
    )
})

test('bundled presets stream through the plugin server', async (t) => {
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
  const ids = [
    'deepseek',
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
  let videos = 0
  const localVideos =
    (await readdir('lib/assets')).filter((name) => /\.[a-f0-9]{12}\.mp4$/.test(name)).length === 11
  for (const id of ids) {
    // Without local videos the server proxies the GitHub Release asset, which needs network.
    if (id !== 'deepseek' && !localVideos) continue
    const res = await fetch(url + '/whale-gallery/preset/' + id, { method: 'HEAD' })
    assert.equal(res.status, 200, id)
    assert.ok(Number(res.headers.get('content-length')) > 50000, id)
    assert.equal(res.headers.get('accept-ranges'), 'bytes', id)
    if (id === 'deepseek') assert.equal(res.headers.get('content-type'), 'image/jpeg')
    else {
      assert.equal(res.headers.get('content-type'), 'video/mp4', id)
      videos++
    }
  }
  if (localVideos) {
    assert.equal(videos, 10)
    const range = await fetch(url + '/whale-gallery/preset/anime-girl', {
      headers: { Range: 'bytes=0-11' },
    })
    assert.equal(range.status, 206)
    assert.match(range.headers.get('content-range') ?? '', /^bytes 0-11\/\d+$/)
    assert.equal(
      Buffer.from(await range.arrayBuffer())
        .subarray(4, 8)
        .toString('ascii'),
      'ftyp',
    )
  }
  const image = await fetch(url + '/whale-gallery/preset/deepseek', {
    headers: { Range: 'bytes=0-2' },
  })
  assert.deepEqual([...Buffer.from(await image.arrayBuffer())], [0xff, 0xd8, 0xff])
  assert.equal((await fetch(url + '/whale-gallery/preset/not-a-preset')).status, 404)
})

const presetIds = [
  'deepseek',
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
const fixture = async (options = {}) => {
  const onDemand = new Set(options.onDemand ?? [])
  const installDelay = options.installDelay ?? 350
  const state = new Map()
  const timers = new Map()
  const requests = []
  for (const id of presetIds)
    state.set(
      id,
      onDemand.has(id)
        ? { installed: false, bundled: false, bytes: 24576 }
        : { installed: true, bundled: true, bytes: 0 },
    )
  const serialize = () =>
    [...state].map(([id, value]) => ({
      id,
      isVideo: id !== 'deepseek',
      bytes: value.bytes,
      installed: value.installed,
      bundled: value.bundled,
      ...(value.state
        ? {
            state: value.state,
            received: value.received ?? 0,
            ...(value.error ? { error: value.error } : {}),
          }
        : {}),
    }))
  const server = createServer(async (req, res) => {
    requests.push((req.method ?? 'GET') + ' ' + (req.url ?? ''))
    if (req.url === '/whale-gallery/presets' && (req.method ?? 'GET') === 'GET') {
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      res.end(JSON.stringify({ presets: serialize() }))
      return
    }
    const presetAction = /^\/whale-gallery\/presets\/([a-z0-9-]+)(?:\/(install|cancel))?$/.exec(
      req.url ?? '',
    )
    if (presetAction) {
      const [, id, verb] = presetAction
      const value = state.get(id)
      if (!value) {
        res.writeHead(404).end()
        return
      }
      if (verb === 'install' && req.method === 'POST') {
        if (value.installed) {
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ installed: true }))
          return
        }
        value.state = 'downloading'
        value.received = 0
        const started = Date.now()
        const timer = setInterval(() => {
          if (value.installed) return
          const elapsed = Date.now() - started
          if (elapsed >= installDelay) {
            value.state = undefined
            value.received = value.bytes
            value.installed = true
            clearInterval(timer)
            timers.delete(id)
          } else value.received = Math.round((value.bytes * elapsed) / installDelay)
        }, 50)
        timers.set(id, timer)
        res.statusCode = 202
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({ state: 'downloading', received: 0, bytes: value.bytes }))
        return
      }
      if (verb === 'cancel' && req.method === 'POST') {
        const timer = timers.get(id)
        if (timer) clearInterval(timer)
        timers.delete(id)
        value.state = undefined
        value.received = 0
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({ cancelled: true }))
        return
      }
      if (!verb && req.method === 'DELETE') {
        if (value.bundled) {
          res.writeHead(409).end()
          return
        }
        value.installed = false
        value.state = undefined
        value.received = 0
        res.end(JSON.stringify({ removed: true }))
        return
      }
      res.writeHead(405).end()
      return
    }
    if (req.url === '/') {
      res.setHeader('Content-Type', 'text/html; charset=utf-8')
      res.end(`<!doctype html><html><head><style>body{margin:0}[data-phase]{height:100vh;position:relative;display:grid;place-content:center}</style></head>
    <body><div data-slot="root"><div style="position:relative"><aside data-slot="sidebar"></aside><main data-phase="hero"><div data-composer-card>test</div></main><div data-shell-overlay></div></div></div><script>
    let current
    const slots={
      inject:(name,fn)=>fn(),
      register:(config,Component)=>{
        current?.remove()
        const launcher=Component({wide:true,...config.inject()})
        current=launcher
        document.querySelector('aside').append(launcher)
        return ()=>launcher.remove()
      }
    }
    const react={createElement:(type,props,...children)=>{
      const node=document.createElement(type)
      for(const [k,v] of Object.entries(props)){
        if(k==='onClick')node.onclick=v
        else node.setAttribute(k==='className'?'class':k,v)
      }
      node.append(...children)
      return node
    }}
    const loader=()=>react
    loader.asset=ref=>ref
    window.__ModuleLoader__={load:({factory})=>{
      const plugin=factory(loader)
      window.__applyGallery=()=>plugin.apply({slots,on:(event,dispose)=>window.disposeGallery=dispose})
      window.__applyGallery()
    }}
    </script><script src="/client.js"></script></body></html>`)
      return
    }
    const preset = /^\/whale-gallery\/preset\/([a-z0-9-]+)$/.exec(req.url ?? '')
    if (preset) {
      const value = state.get(preset[1])
      if (!value || !value.installed) {
        res.writeHead(404).end()
        return
      }
      if (preset[1] === 'deepseek') {
        res.setHeader('Content-Type', 'image/webp')
        res.end(await readFile('test/photo.webp'))
      } else {
        res.setHeader('Content-Type', 'video/mp4')
        res.end(await readFile('art/background.mp4'))
      }
      return
    }
    if (req.url.endsWith('.png')) {
      res.setHeader('Content-Type', 'image/png')
      res.end(await readFile('art/whale-logo.png'))
      return
    }
    if (req.url.endsWith('.mp4')) {
      res.setHeader('Content-Type', 'video/mp4')
      res.end(await readFile('art/background.mp4'))
      return
    }
    const asset = req.url.match(
      /^\/plugins\/dsh-whale-isle-wallpaper\/assets\/([a-z0-9-]+\.[a-f0-9]{12}\.(?:webp|jpe?g))$/,
    )
    if (asset || req.url === '/client.js') {
      res.setHeader(
        'Content-Type',
        asset
          ? asset[1].endsWith('.webp')
            ? 'image/webp'
            : 'image/jpeg'
          : 'application/javascript; charset=utf-8',
      )
      res.end(await readFile(asset ? 'lib/assets/' + asset[1] : 'lib/client.js'))
      return
    }
    res.writeHead(404).end()
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  return {
    url: 'http://127.0.0.1:' + server.address().port,
    close: () => {
      for (const timer of timers.values()) clearInterval(timer)
      server.close()
    },
    state,
    requests,
  }
}
test('gallery with Chromium', async (t) => {
  const host = process.env.DSH_GALLERY_URL
    ? { url: process.env.DSH_GALLERY_URL, close: () => {} }
    : await fixture()
  t.after(() => host.close())
  const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
  t.after(async () => await browser.close())
  const page = await browser.newPage({ locale: 'zh-CN', viewport: { width: 1440, height: 900 } })
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  page.setDefaultTimeout(12000)
  const gallery = page.locator('#whale-gallery')
  const control = (sel) => gallery.locator(sel)
  const click = async (sel) => await control(sel).click()
  const clickTool = async (name) => {
    const menu = ['theme', 'studio'].includes(name) ? '#toolsMenu' : '#addMenu'
    if (!(await control(menu).evaluate((node) => node.open))) {
      await control(menu).locator('summary').click()
    }
    await click('#' + name)
  }
  const active = async (id) =>
    await page.waitForSelector('.whale-gallery-wall[data-current="' + id + '"]', { state: 'attached' })
  const oneLayer = async () =>
    await page.waitForFunction(
      () => document.querySelector('.whale-gallery-wall')?.querySelectorAll('video,img').length === 1,
    )
  const home = async () => {
    await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 20000 })
    await page.locator('.whale-gallery-launch').waitFor({ state: 'attached' })
    if (process.env.DSH_GALLERY_URL) {
      await page
        .getByText('继续', { exact: true })
        .click({ timeout: 1800 })
        .catch(() => {})
      await page.waitForTimeout(500)
      await page.keyboard.press('Escape')
      await page.waitForTimeout(370)
    }
  }
  const capture = async (name) => {
    if (process.env.CAPTURE) await page.screenshot({ path: process.env.CAPTURE + '/' + name + '.png' })
  }
  await home()
  await active('deepseek')
  await page.waitForTimeout(650)
  await capture('chat')
  await page.locator('.whale-gallery-launch').click()
  await control('dialog[open]').waitFor()
  await control('.cover img').evaluate(async (image) => {
    await image.decode()
    await Promise.all(image.getAnimations().map((animation) => animation.finished))
  })
  await page.waitForTimeout(120)
  assert.equal(
    await control('.cover img').evaluate((image) =>
      image.getAnimations().some((a) => a.playState === 'running'),
    ),
    false,
  )
  const sizes = await control('.choose img').evaluateAll(async (images) => {
    await Promise.all(images.map((image) => image.decode()))
    return images.map((image) => image.naturalWidth)
  })
  assert.equal(sizes.length, 11)
  assert.ok(sizes.every((width) => width > 0))
  await control('#addMenu summary').click()
  assert.equal(await control('#import').isVisible(), true)
  assert.equal(await control('#collect').isVisible(), true)
  assert.equal(await control('#sync').isVisible(), true)
  await control('#toolsMenu summary').click()
  assert.equal(await control('#addMenu').evaluate((menu) => menu.open), false)
  assert.equal(await control('#theme').isVisible(), true)
  assert.equal(await control('#studio').isVisible(), true)
  await page.keyboard.press('Escape')
  assert.equal(await control('#toolsMenu').evaluate((menu) => menu.open), false)
  assert.equal(await control('dialog[open]').isVisible(), true)
  await page.mouse.move(438, 405)
  await page.waitForTimeout(330)
  for (const mark of [page.locator('.whale-gallery-mark'), control('.panel .brand')]) {
    assert.equal(
      await mark.evaluate(async (img) => {
        await img.decode()
        return img.naturalWidth
      }),
      1536,
    )
  }
  await capture('gallery')
  await control('.ocean').evaluate(async (v) => {
    await v.play()
  })
  assert.equal(
    await control('.ocean').evaluate((v) => v.muted && v.loop && v.videoWidth === 1280 && !v.paused),
    true,
  )
  await t.test('panel video advances independently, pauses, and resumes', async () => {
    const movie = control('.ocean')
    const time = await movie.evaluate((v) => v.currentTime)
    await page.waitForTimeout(400)
    assert.notEqual(await movie.evaluate((v) => v.currentTime), time)
    await click('#movie')
    assert.equal(await movie.evaluate((v) => v.paused), true)
    await control('#panelOpacity').fill('65')
    assert.equal(await movie.evaluate((v) => v.style.opacity), '0.65')
    await active('deepseek')
    await control('#panelOpacity').fill('90')
    await click('#movie')
    await movie.evaluate((v) => v.play())
  })
  await t.test('full-window wallpaper keeps the Windows caption tint in sync', async () => {
    const fill = () =>
      page.evaluate(() => document.body.style.getPropertyValue('--dsw-specific-sidebar-fill'))
    await page.evaluate(() => {
      const probe = document.createElement('span')
      probe.id = 'caption-probe'
      probe.style.cssText =
        'position:fixed;visibility:hidden;pointer-events:none;background-color:var(--dsw-specific-sidebar-fill,#222);color:var(--dsw-alias-label-primary)'
      document.body.append(probe)
    })
    const probe = (value) =>
      page.waitForFunction(
        (expected) =>
          getComputedStyle(document.querySelector('#caption-probe')).backgroundColor === expected,
        value,
      )
    const tinted = async (value) =>
      await page.waitForFunction(
        (expected) => document.body.style.getPropertyValue('--dsw-specific-sidebar-fill') === expected,
        value,
      )
    assert.match(await fill(), /^rgba\(/)
    // The native Windows caption overlay must not add a second tint over the translucent strip.
    await probe('rgba(0, 0, 0, 0)')
    await click('#chatOnly')
    assert.equal(await fill(), '')
    await probe('rgb(34, 34, 34)')
    await click('#full')
    assert.match(await fill(), /^rgba\(/)
    await probe('rgba(0, 0, 0, 0)')
    const light = await fill()
    await page.evaluate(() => {
      document.body.setAttribute('data-ds-dark-theme', '')
    })
    await page.waitForFunction((previous) => {
      const value = document.body.style.getPropertyValue('--dsw-specific-sidebar-fill')
      return value !== '' && value !== previous
    }, light)
    const dark = await fill()
    assert.notEqual(dark, light)
    await page.evaluate(() => {
      document.body.removeAttribute('data-ds-dark-theme')
    })
    await tinted(light)
    await click('.toggle')
    assert.equal(await fill(), '')
    await probe('rgb(34, 34, 34)')
    await click('.toggle')
    await active('deepseek')
    await tinted(light)
    await probe('rgba(0, 0, 0, 0)')
  })
  await t.test('full-window wallpaper adapts the junction, composer mask, and caption strip', async () => {
    await page.evaluate(() => {
      const parent = document.querySelector('.whale-gallery-wall')?.parentElement
      if (!parent) throw new Error('missing wallpaper host')
      const content = document.createElement('div')
      content.id = 'corner-probe'
      content.style.borderRadius = '16px 0 0 0'
      const main = document.createElement('div')
      main.dataset.slot = 'main'
      content.append(main)
      const pane = document.createElement('div')
      pane.id = 'pane-probe'
      pane.style.borderRadius = '16px 0 0 0'
      pane.dataset.dockkitColumn = '0'
      pane.dataset.dockkitPane = ''
      const right = document.createElement('div')
      right.dataset.rightbarCol = ''
      const panel = document.createElement('div')
      panel.dataset.sidebarRightPanel = 'fullscreen'
      panel.append(pane)
      right.append(panel)
      const seat = document.createElement('div')
      seat.id = 'seat-probe'
      seat.className = 'test_composerSeat'
      seat.style.background = 'linear-gradient(180deg, transparent 0px, rgb(20, 21, 23) 36px)'
      parent.append(content, right, seat)
      parent.classList.add('frame-probe')
      const style = document.createElement('style')
      style.id = 'frame-probe-style'
      style.textContent = '.frame-probe::before{content:"";display:block;height:40px}'
      document.head.append(style)
    })
    const radii = () =>
      page.evaluate(() =>
        ['#corner-probe', '#pane-probe'].map(
          (selector) => getComputedStyle(document.querySelector(selector)).borderTopLeftRadius,
        ),
      )
    assert.deepEqual(await radii(), ['0px', '0px'])
    const seatMask = () =>
      page.locator('#seat-probe').evaluate((node) => getComputedStyle(node).backgroundImage)
    assert.equal(await seatMask(), 'none')
    const strip = () =>
      page.evaluate(
        () => getComputedStyle(document.querySelector('.frame-probe'), '::before').backdropFilter,
      )
    assert.equal(await strip(), 'blur(9px)')
    await click('#chatOnly')
    assert.deepEqual(await radii(), ['16px', '16px'])
    assert.match(await seatMask(), /linear-gradient/)
    assert.equal(await strip(), 'none')
    await click('#full')
    assert.deepEqual(await radii(), ['0px', '0px'])
    assert.equal(await seatMask(), 'none')
    assert.equal(await strip(), 'blur(9px)')
    await page.evaluate(() => {
      document.querySelector('#corner-probe')?.remove()
      document.querySelector('#pane-probe')?.closest('[data-rightbar-col]')?.remove()
      document.querySelector('#seat-probe')?.remove()
      document.querySelector('.frame-probe')?.classList.remove('frame-probe')
      document.querySelector('#frame-probe-style')?.remove()
    })
  })
  await t.test('actions confirm completion with notices', async () => {
    const notice = (text) => control('[role=status]').filter({ hasText: text }).waitFor()
    await click('[data-id=anime-girl] .choose')
    await active('anime-girl')
    await notice('已应用「二次元少女」')
    await click('[data-id=anime-girl] .favorite')
    await notice('已收藏「二次元少女」')
    await click('[data-id=anime-girl] .favorite')
    await notice('已取消收藏「二次元少女」')
    await control('#blur').fill('4')
    await notice('模糊已调整为 4 px')
    await control('#visibility').fill('50')
    await notice('可见度已调整为 50%')
    await click('#reset')
    await notice('已恢复默认显示设置')
    await control('select').selectOption('5')
    await notice('已开启轮播：每 5 分钟')
    await control('select').selectOption('0')
    await notice('已关闭轮播')
    await click('#chatOnly')
    await notice('已切换为仅聊天区')
    await click('#full')
    await notice('已切换为铺满窗口')
    await click('#movie')
    await notice('已暂停弹窗背景')
    await click('#movie')
    await notice('已播放弹窗背景')
    await control('#panelOpacity').fill('75')
    await notice('弹窗背景可见度已调整为 75%')
    await control('#panelOpacity').fill('90')
    await notice('弹窗背景可见度已调整为 90%')
    await click('.toggle')
    await notice('已关闭显示壁纸')
    await click('.toggle')
    await notice('已开启显示壁纸')
    await active('anime-girl')
  })
  await t.test('eleven bundled wallpapers and rapid selection', async () => {
    assert.equal(await control('article').count(), 11)
    await click('[data-id=anime-girl] .choose')
    await active('anime-girl')
    await control('#next').evaluate((button) => {
      for (let step = 0; step < 5; step++) button.click()
    })
    await active('kitten')
    await oneLayer()
    await click('[data-id=kitten] .favorite')
    await click('[data-tab=saved]')
    assert.equal(await control('article').count(), 1)
    await click('.choose')
    await active('kitten')
    await click('#preview')
    await control('#return').waitFor()
    assert.equal(
      await control('.ocean').evaluate((v) => v.paused && getComputedStyle(v).display === 'none'),
      true,
    )
    assert.equal(await page.locator('.whale-gallery-wall video').count(), 1)
    assert.equal(await control('.live-cover').locator('video').count(), 0)
    await page.keyboard.press('Escape')
    await control('.panel').waitFor()
    await click('[data-tab=all]')
    await page.keyboard.press('ArrowRight')
    await active('anime-girl-2')
    await control('#blur').fill('6')
    await control('#visibility').fill('46')
    await control('select').selectOption('15')
  })
  await t.test('image and invalid file in one batch, restore after reload', async () => {
    await control('#files').setInputFiles([
      { name: '<海岸>.webp', mimeType: 'image/webp', buffer: await readFile('test/photo.webp') },
      { name: 'bad.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('bad') },
    ])
    await control('[role=status]').filter({ hasText: '跳过 1' }).waitFor()
    await page.waitForSelector('.whale-gallery-wall img[src^="blob:"]')
    await oneLayer()
    assert.equal(await control('.name').textContent(), '<海岸>')
    await home()
    await page.waitForSelector('.whale-gallery-wall img[src^="blob:"]')
    await page.keyboard.press('Alt+Shift+w')
    await control('.panel').waitFor()
    assert.equal(await control('#visibility').inputValue(), '46')
    assert.equal(await control('#blur').inputValue(), '6')
    assert.equal(await control('select').inputValue(), '15')
    assert.equal(await control('[aria-pressed=true].favorite').count(), 1)
    await click('#reset')
    await click('[data-tab=local]')
    await click('.delete')
    await click('#cancel')
    assert.equal(await control('article').count(), 1)
    await click('.delete')
    await click('#remove')
    await active('deepseek')
    await control('[role=status]').filter({ hasText: '已移除「<海岸>」' }).waitFor()
    await control('.empty').waitFor()
  })
  for (const ext of ['webm', 'mp4'])
    await t.test('muted ' + ext + ' video and removal', async () => {
      const content = await readFile('test/clip.' + ext)
      await control('#files').setInputFiles({
        name: 'clip.' + ext,
        mimeType: 'video/' + ext,
        buffer: content,
      })
      await page.waitForFunction(() => {
        const v = document.querySelector('.whale-gallery-wall video')
        return v && v.loop && v.muted && !v.paused && v.readyState >= 2 && v.duration > 0
      })
      await page.waitForFunction(
        () => document.querySelector('.whale-gallery-wall video')?.currentTime > 0,
        null,
        { polling: 40 },
      )
      const playing = async (selector) => {
        const vid = control(selector)
        await vid.waitFor()
        assert.ok(
          await vid.evaluate(async (v) => {
            if (!v.muted || !v.loop) return false
            await v.play()
            const start = v.currentTime
            await new Promise((resolve) => setTimeout(resolve, 170))
            return !v.paused && start !== v.currentTime
          }),
        )
      }
      await playing('.live-cover video')
      await control('.choose').hover()
      await playing('.choose video')
      await click('#frame')
      await playing('.frame-view video')
      await control('[data-key=zoom]').fill('155')
      await control('[data-key=x]').fill('34')
      await control('[data-key=fit]').selectOption('contain')
      await playing('.frame-view video')
      await click('#saveFrame')
      const videoStyle = () =>
        page
          .locator('.whale-gallery-wall video')
          .evaluate((v) => [v.style.transform, v.style.objectPosition, v.style.objectFit])
      assert.deepEqual(await videoStyle(), ['scale(1.55)', '34% 50%', 'contain'])
      await clickTool('theme')
      await playing('.sample video')
      await click('#back')
      await click('#close')
      await control('.live-cover video').waitFor({ state: 'detached' })
      await page.keyboard.press('Alt+Shift+w')
      await playing('.live-cover video')
      await click('[data-tab=all]')
      await click('[data-id=deepseek] .choose')
      await active('deepseek')
      await click('[data-tab=local]')
      await click('.choose')
      await page.waitForSelector('.whale-gallery-wall video')
      await oneLayer()
      await control('.choose[aria-pressed=true]').waitFor()
      assert.deepEqual(await videoStyle(), ['scale(1.55)', '34% 50%', 'contain'])
      await click('.delete')
      await click('#remove')
      await active('deepseek')
      await oneLayer()
      assert.equal(await page.locator('.whale-gallery-wall video').count(), 0)
    })
  await t.test('drop and remove, toggle and compact view', async () => {
    const content = Array.from(await readFile('test/photo.webp'))
    await control('dialog[open]').evaluate((node, data) => {
      const transfer = new DataTransfer()
      transfer.items.add(new File([new Uint8Array(data)], 'drop.webp', { type: 'image/webp' }))
      node.dispatchEvent(
        new DragEvent('drop', { dataTransfer: transfer, bubbles: true, cancelable: true, composed: true }),
      )
    }, content)
    await page.waitForSelector('.whale-gallery-wall img[src^="blob:"]')
    await click('.delete')
    await click('#remove')
    await active('deepseek')
    await click('[data-tab=all]')
    await click('.toggle')
    assert.equal(await page.locator('.whale-gallery-wall>*').count(), 0)
    await click('.toggle')
    await active('deepseek')
    await page.setViewportSize({ width: 385, height: 740 })
    await page.waitForTimeout(400)
    await capture('compact')
    assert.ok(await control('.panel').evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
    await page.setViewportSize({ width: 1440, height: 900 })
    await click('#close')
    await control('.panel').waitFor({ state: 'hidden' })
    assert.equal(await control('.ocean').evaluate((v) => v.paused), true)
    assert.equal(await page.locator('.whale-gallery-wall video').count(), 0)
  })

  await page.keyboard.press('Alt+Shift+w')
  await t.test('full frame, per-wallpaper glass, live preview, picker and reset', async () => {
    const wall = page.locator('.whale-gallery-wall')
    await click('#chatOnly')
    assert.equal(await page.locator('[data-phase]>.whale-gallery-wall').count(), 1)
    await click('#full')
    assert.equal(await wall.getAttribute('data-full'), '')
    await click('[data-id=vocaloid] .choose')
    await active('vocaloid')
    await oneLayer()
    await clickTool('theme')
    await click('#glass')
    await control('[role=status]').filter({ hasText: '已应用「玻璃卡片」预设' }).waitFor()
    await page.evaluate(() => {
      const parent = document.querySelector('.whale-gallery-wall')?.parentElement
      parent?.classList.add('frame-probe')
      const style = document.createElement('style')
      style.id = 'frame-probe-style'
      style.textContent = '.frame-probe::before{content:"";display:block;height:40px}'
      document.head.append(style)
      const side = document.createElement('div')
      side.id = 'sidebar-probe'
      side.dataset.slot = 'sidebar'
      const inner = document.createElement('div')
      inner.id = 'sidebar-probe-inner'
      side.append(inner)
      document.body.append(side)
    })
    await control('#target').selectOption('顶部操作栏')
    assert.equal(await control('.sample-view iframe').count(), 0)
    assert.equal(await control('.pv-titlebar').count(), 1)
    await click('#glass')
    assert.match(
      await page.evaluate(
        () => getComputedStyle(document.querySelector('.frame-probe'), '::before').backdropFilter,
      ),
      /blur\(22px\)/,
    )
    assert.match(
      await control('.sample-view [data-skin]').evaluate((node) => getComputedStyle(node).backdropFilter),
      /blur\(22px\)/,
    )
    await control('#target').selectOption('左侧边栏')
    await click('#glass')
    assert.match(
      await page.locator('#sidebar-probe-inner').evaluate((node) => getComputedStyle(node).backdropFilter),
      /blur\(22px\)/,
    )
    await control('#target').selectOption('对话输入框')
    await page.evaluate(() => {
      document.querySelector('.frame-probe')?.classList.remove('frame-probe')
      document.querySelector('#frame-probe-style')?.remove()
      document.querySelector('#sidebar-probe')?.remove()
    })
    await control('#binding').selectOption('one')
    await control('[data-key=opacity]').fill('48')
    await control('[data-key=count]').fill('64')
    await control('[data-key=kind]').selectOption('星芒')
    await control('[data-key=hasGradient]').check()
    await control('[data-key=fill2]').evaluate((node, value) => {
      node.value = value
      node.dispatchEvent(new Event('input', { bubbles: true }))
    }, '#ff3366')
    await control('[data-key=gradientAngle]').fill('45')
    await page.waitForFunction(() => {
      const node = document.querySelector('[data-composer-card]')
      return node && getComputedStyle(node).backgroundImage.startsWith('linear-gradient(45deg,')
    })
    const gradient = await page
      .locator('[data-composer-card]')
      .first()
      .evaluate((node) => getComputedStyle(node).backgroundImage)
    assert.match(gradient, /^linear-gradient\(45deg,/)
    assert.match(gradient, /255, 51, 102/)
    await page.waitForTimeout(300)
    await capture('theme')
    const previewInfo = async () =>
      await control('.sample-view').evaluate((view) => {
        const frame = view.querySelector('iframe')
        const doc = frame?.contentDocument
        const target = doc?.querySelector('[data-wg-sample-target]')
        return {
          hasFrame: !!frame,
          text: target?.textContent ?? view.textContent ?? '',
          backdrop: target ? getComputedStyle(target).backdropFilter : '',
          background: target ? getComputedStyle(target).backgroundImage : '',
        }
      })
    assert.equal(await control('#sampleHint').textContent(), '当前页面实景')
    const composerPreview = await previewInfo()
    assert.equal(composerPreview.hasFrame, true)
    assert.equal(composerPreview.text.trim(), 'test')
    assert.match(composerPreview.backdrop, /blur\(22px\)/)
    assert.match(composerPreview.background, /^linear-gradient\(45deg,/)
    await click('#try')
    await control('#return').waitFor()
    await page.keyboard.press('Escape')
    await control('#pick').waitFor()
    await click('#pick')
    const composer = await page.locator('[data-composer-card]').boundingBox()
    assert.ok(composer)
    const center = [composer.x + composer.width / 2, composer.y + composer.height / 2]
    await page.mouse.move(center[0], center[1])
    await page.waitForFunction(() => {
      const overlay = [...document.body.children].find(
        (node) => node instanceof HTMLElement && getComputedStyle(node).zIndex === '2147483647',
      )
      return overlay?.lastElementChild?.textContent?.includes('对话输入框')
    })
    await page.mouse.click(center[0], center[1])
    await control('#target').waitFor()
    assert.ok((await control('#target').inputValue()).startsWith('@'))
    assert.equal(await control('#picked').isVisible(), true)
    assert.equal(await control('.picked-name').textContent(), '对话输入框')
    assert.equal(await control('.sample-card b').textContent(), '点选 · 对话输入框')
    assert.equal(await control('#sampleHint').textContent(), '当前页面实景')
    const pickedComposer = await previewInfo()
    assert.equal(pickedComposer.hasFrame, true)
    assert.equal(pickedComposer.text.trim(), 'test')
    await control('[role=status]').filter({ hasText: '已选中界面组件：对话输入框' }).waitFor()
    await capture('picked')
    await click('#pick')
    const launcher = await page.locator('.whale-gallery-launch').boundingBox()
    assert.ok(launcher)
    await page.mouse.move(launcher.x + launcher.width / 2, launcher.y + launcher.height / 2)
    await page.mouse.click(launcher.x + launcher.width / 2, launcher.y + launcher.height / 2)
    await control('#target').waitFor()
    assert.ok((await control('#target').inputValue()).startsWith('@'))
    assert.equal(await control('#picked').isVisible(), true)
    assert.ok((await control('#picked code').textContent()).length > 0)
    assert.match(await control('.sample-card b').textContent(), /^点选 · /)
    assert.equal(await control('.picked-name').textContent(), '侧栏按钮')
    const pickedSidebar = await previewInfo()
    assert.equal(pickedSidebar.hasFrame, true)
    assert.match(pickedSidebar.text, /鲸屿壁纸/)
    await control('#target').selectOption('菜单')
    assert.equal(await control('.sample-view iframe').count(), 0)
    assert.equal(await control('#sampleHint').textContent(), '组件示例')
    assert.equal(await control('.pv-menu').filter({ hasText: '引用到新对话' }).count(), 1)
    await control('#target').selectOption('首页标题')
    assert.equal(await control('.sample-view iframe').count(), 0)
    assert.equal(await control('#sampleHint').textContent(), '组件示例')
    assert.equal(await control('.pv-hero-title').textContent(), '探索未至之境')
    await control('[data-key=size]').fill('28')
    await click('#saveTheme')
    await click('#close')
    await page.waitForTimeout(450)
    await capture('glass')
    const blur = () =>
      page
        .locator('[data-composer-card]')
        .first()
        .evaluate((n) => getComputedStyle(n).backdropFilter)
    assert.match(await blur(), /22px/)
    assert.equal(await wall.locator('i').count(), 64)
    await home()
    await active('vocaloid')
    assert.match(await blur(), /22px/)
    await page.keyboard.press('Alt+Shift+w')
    await click('[data-id=deepseek] .choose')
    await active('deepseek')
    assert.doesNotMatch(await blur(), /22px/)
    await click('[data-id=vocaloid] .choose')
    await active('vocaloid')
    assert.match(await blur(), /22px/)
    await clickTool('theme')
    await click('#unlink')
    assert.doesNotMatch(await blur(), /22px/)
    await click('[data-id=deepseek] .choose')
    await active('deepseek')
  })
  await t.test('layers, drag, undo redo, PNG export, save and reopen project', async () => {
    await clickTool('studio')
    await control('#gradient').waitFor()
    assert.ok(await control('.photoOpts').isVisible())
    await click('[data-add=光晕]')
    await control('[data-key=x]').fill('28')
    await control('[data-key=y]').fill('43')
    await click('[data-add=文字]')
    await control('textarea').fill('星海来信')
    await control('[data-key=font]').fill('SimSun')
    await control('[data-key=weight]').fill('5')
    const b = await control('canvas').boundingBox()
    await page.mouse.move(b.x + b.width * 0.5, b.y + b.height * 0.5)
    await page.mouse.down()
    await page.mouse.move(b.x + b.width * 0.25, b.y + b.height * 0.19, { steps: 6 })
    await page.mouse.up()
    await page.waitForTimeout(150)
    assert.equal(await control('[data-key=x]').inputValue(), '25')
    await click('#copy')
    await click('#undo')
    assert.equal(await control('#layers>div').count(), 3)
    await click('#redo')
    await click('#cut')
    await page.waitForTimeout(300)
    await control('#layers>div button').first().click()
    await capture('studio')
    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 7000 }),
      click('#export'),
    ])
    const bytes = await readFile(await download.path())
    assert.equal(bytes.readUInt32BE(16), 2560)
    assert.equal(bytes.readUInt32BE(20), 1440)
    await control('[role=status]').filter({ hasText: '已导出 PNG' }).waitFor()
    await click('#saveArt')
    await control('[data-tab=works][aria-pressed=true]').waitFor()
    await oneLayer()
    await control('[role=status]').filter({ hasText: '作品和图层已保存' }).waitFor()
    assert.equal(await control('article').count(), 1)
    const chosen = await control('article').getAttribute('data-id')
    await active(chosen)
    await home()
    await active(chosen)
    await page.keyboard.press('Alt+Shift+w')
    await clickTool('studio')
    await control('textarea').waitFor()
    assert.equal(await control('textarea').inputValue(), '星海来信')
    await click('#back')
    await click('[data-tab=works]')
    await click('.delete')
    await click('#remove')
    await active('deepseek')
  })
  await t.test('local project folder and duplicate detection', async () => {
    const dir = await mkdtemp(resolve(tmpdir(), 'gallery-project-'))
    try {
      await writeFile(
        resolve(dir, 'project.json'),
        JSON.stringify({ title: '本地工程', file: 'sea.webp', preview: 'preview.webp', type: 'image' }),
      )
      await writeFile(resolve(dir, 'sea.webp'), await readFile('test/photo.webp'))
      await writeFile(resolve(dir, 'preview.webp'), await readFile('test/cover.webp'))
      await clickTool('collect')
      await control('#directory').setInputFiles(dir)
      await control('.results input').waitFor()
      assert.equal(await control('.results input').count(), 1)
      await click('#checkAll')
      await click('#addChecked')
      await control('[data-tab=collected][aria-pressed=true]').waitFor()
      await control('.choose[aria-pressed=true]').first().waitFor()
      await oneLayer()
      assert.equal(await control('.name').textContent(), '本地工程')
      await clickTool('collect')
      await control('#directory').setInputFiles(dir)
      await control('.results input:disabled').waitFor()
      await click('#back')
      await click('.delete')
      await click('#remove')
      await active('deepseek')
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })
  await t.test(
    'Steam sync dialog, linked video, matching preset, filter, deduplication and cleanup',
    async () => {
      const names = [
        '演示项目 1',
        '演示项目 2',
        '演示项目 3',
        '演示项目 4',
        '演示项目 5',
        '演示项目 6',
        '演示项目 7',
        '演示项目 8',
      ]
      const colors = [
        '#56aee0',
        '#82b2aa',
        '#edaf93',
        '#9f75d3',
        '#f2b576',
        '#61c1db',
        '#fb8265',
        '#60e2ca',
      ]
      const wallpapers = names.map((title, i) => ({
        id: String(i + 1).repeat(32),
        title,
        category: '演示项目',
        kind: i === 0 ? '视频' : i % 2 ? '工程封面' : '图片',
        scheme: colors[i],
      }))
      await page.route('**/whale-gallery/inventory', (r) => r.fulfill({ json: { wallpapers } }))
      await page.route('**/whale-gallery/preview/*', async (r) => {
        const num = Number(r.request().url().at(-1)) - 1
        return r.fulfill({
          contentType: 'image/webp',
          body: await readFile(num % 2 ? 'test/cover.webp' : 'test/photo.webp'),
        })
      })
      await page.route('**/whale-gallery/media/*', async (r) =>
        r.request().url().endsWith('1')
          ? r.fulfill({ contentType: 'video/mp4', body: await readFile('test/clip.mp4') })
          : r.fulfill({ contentType: 'image/webp', body: await readFile('test/photo.webp') }),
      )
      await page.route('**/wallpaper-engine/glass-presets**', (r) =>
        r.fulfill({
          json: r.request().url().endsWith('/ocean')
            ? { values: { blur: 23, glassAlpha: 40, leftSidebarCornerRadius: '15' } }
            : { presets: [{ name: names[0], id: 'ocean' }] },
        }),
      )
      await clickTool('sync')
      await control('.steam label').first().waitFor()
      assert.equal(await control('.steam label').count(), 8)
      await control('.steam input').first().check()
      await control('#search').fill('演示项目 2')
      await click('#checkAll')
      await control('#search').fill('')
      await page.mouse.move(844, 208)
      await page.waitForTimeout(500)
      await capture('sync')
      assert.equal(await control('.steam input:checked').count(), 2)
      await click('#addChecked')
      await control('[data-tab=collected][aria-pressed=true]').waitFor()
      await control('.live-cover video').waitFor()
      await oneLayer()
      assert.equal(await control('article').count(), 2)
      assert.match(
        await page
          .locator('[data-composer-card]')
          .first()
          .evaluate((n) => getComputedStyle(n).backdropFilter),
        /23px/,
      )
      await clickTool('sync')
      await control('.steam input:disabled').first().waitFor()
      assert.equal(await control('.steam input:disabled').count(), 2)
      await click('#back')
      await click('#next')
      await control('article:nth-child(2) .choose[aria-pressed=true]').waitFor()
      await oneLayer()
      assert.match(
        await page
          .locator('[data-composer-card]')
          .first()
          .evaluate((n) => getComputedStyle(n).backdropFilter),
        /18px/,
      )
      await control('.delete').first().click()
      await click('#remove')
      await control('article:only-child').waitFor()
      await click('.delete')
      await click('#remove')
      await active('deepseek')
      await page.unroute('**/wallpaper-engine/glass-presets**')
      for (const part of ['inventory', 'media/*', 'preview/*'])
        await page.unroute('**/whale-gallery/' + part)
    },
  )
  await t.test(
    'engine inventory fixture, copy image, scene cover, embedded MP4, reject foreign links',
    async () => {
      await page.route('**/wallpaper-engine/**', async (r) => {
        const u = new URL(r.request().url())
        if (u.pathname.endsWith('glass-presets'))
          return r.fulfill({ json: { presets: [{ id: 'ocean', name: '深海' }] } })
        if (u.pathname.endsWith('/ocean'))
          return r.fulfill({
            json: { values: { glassAlpha: 44, blur: 19, glassColor: { light: '#aadfff' } } },
          })
        if (u.pathname.endsWith('/inventory'))
          return r.fulfill({
            json: {
              wallpapers: [
                {
                  type: 'image',
                  id: 'a',
                  title: '海岸',
                  media: '/wallpaper-engine/media/abc?v=12',
                  mediaExt: 'webp',
                },
                { type: 'scene', id: 'b', title: '林海', preview: '/wallpaper-engine/preview/def' },
                { type: 'scene', id: 'c', title: '动景', sceneVideo: '/wallpaper-engine/scene-video/ghi' },
                { type: 'web', id: 'd', title: '外部', preview: 'https://example.invalid/no.jpg' },
              ],
            },
          })
        if (u.pathname.includes('scene-video'))
          return r.fulfill({ contentType: 'video/mp4', body: await readFile('test/clip.mp4') })
        return r.fulfill({
          contentType: 'image/webp',
          body: await readFile(`test/${u.pathname.includes('preview') ? 'cover' : 'photo'}.webp`),
        })
      })
      await clickTool('collect')
      await click('#engine')
      await control('.results input').first().waitFor()
      assert.equal(await control('.results input').count(), 3)
      await control('#preset').selectOption('we-ocean')
      await click('#checkAll')
      await click('#addChecked')
      await control('[data-tab=collected][aria-pressed=true]').waitFor()
      await control('.choose[aria-pressed=true]').first().waitFor()
      assert.match(
        await page
          .locator('[data-composer-card]')
          .first()
          .evaluate((n) => getComputedStyle(n).backdropFilter),
        /19px/,
      )
      await oneLayer()
      assert.equal(await control('article').count(), 3)
      await page.unroute('**/wallpaper-engine/**')
      await click('#next')
      await oneLayer()
      await click('#next')
      await page.locator('.whale-gallery-wall video').waitFor()
      for (let i = 0; i < 3; i++) {
        await control('.delete').first().click()
        await click('#remove')
        await page.waitForFunction(
          (length) =>
            document.querySelector('#whale-gallery').shadowRoot.querySelectorAll('article').length ===
            length,
          2 - i,
        )
      }
      await active('deepseek')
      await click('[data-tab=all]')
      await click('#close')
      await control('.panel').waitFor({ state: 'hidden' })
    },
  )
  if (!process.env.DSH_GALLERY_URL)
    await t.test('re-applying the client replaces the old gallery and keeps one wall layer', async () => {
      assert.equal(await page.locator('.whale-gallery-wall').count(), 1)
      assert.equal(await page.locator('style[data-wg=host]').count(), 1)
      assert.equal(await page.locator('style[data-wg=appearance]').count(), 1)
      await page.evaluate(() => window.__applyGallery())
      await page.waitForSelector('.whale-gallery-wall[data-current="deepseek"] img')
      assert.equal(await page.locator('.whale-gallery-wall').count(), 1)
      assert.equal(await control('dialog[open]').count(), 0)
      assert.equal(await page.locator('.whale-gallery-launch').count(), 1)
      assert.equal(await page.locator('style[data-wg=host]').count(), 1)
      assert.equal(await page.locator('style[data-wg=appearance]').count(), 1)
      await page.locator('.whale-gallery-launch').click()
      await control('dialog[open]').waitFor()
      await click('[data-id=anime-girl] .choose')
      await active('anime-girl')
      await oneLayer()
      assert.equal(await page.locator('.whale-gallery-wall').count(), 1)
      assert.equal(
        await page
          .locator('.whale-gallery-wall')
          .evaluate((wall) => wall instanceof HTMLElement && wall.dataset.current),
        'anime-girl',
      )
      await click('[data-id=deepseek] .choose')
      await active('deepseek')
      await oneLayer()
      await click('#close')
      await control('.panel').waitFor({ state: 'hidden' })
    })
  if (!process.env.DSH_GALLERY_URL)
    await t.test('navigation, autoplay timer, and disposal', async () => {
      await page.evaluate(() => {
        document.querySelector('main').outerHTML = '<main data-phase="active"></main>'
      })
      await active('deepseek')
      await page.clock.install()
      await page.keyboard.press('Alt+Shift+w')
      await control('select').selectOption('1')
      await click('#close')
      await page.waitForTimeout(150)
      await page.clock.fastForward(61000)
      await active('anime-girl')
      await page.evaluate(() => window.disposeGallery())
      assert.equal(await gallery.count(), 0)
      assert.equal(await page.locator('.whale-gallery-wall').count(), 0)
    })
  assert.deepEqual(errors, [])
})

test('preset videos install on demand from the gallery', async (t) => {
  const host = await fixture({ onDemand: ['anime-girl', 'anime', 'kitten'] })
  t.after(() => host.close())
  const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
  t.after(async () => await browser.close())
  const page = await browser.newPage({ locale: 'zh-CN', viewport: { width: 1440, height: 900 } })
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  page.setDefaultTimeout(12000)
  const gallery = page.locator('#whale-gallery')
  const control = (sel) => gallery.locator(sel)
  const notice = (text) => control('[role=status]').filter({ hasText: text }).waitFor()
  const openGallery = async () => {
    await page.locator('.whale-gallery-launch').waitFor({ state: 'attached' })
    await page.locator('.whale-gallery-launch').click()
    await control('dialog[open]').waitFor()
  }

  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 20000 })
  await openGallery()
  await page.waitForSelector('.whale-gallery-wall[data-current="deepseek"]')

  const installGirl = control('[data-id=anime-girl] .install')
  await installGirl.waitFor({ state: 'visible' })
  assert.equal(await installGirl.getAttribute('data-state'), 'idle')
  assert.match(await installGirl.getAttribute('title'), /^安装 二次元少女（24 KB/)
  assert.equal(await control('[data-id=vocaloid] .install').isVisible(), false)
  assert.equal(await control('[data-id=deepseek] .install').count(), 0)

  // Installing from the card button must not replace the current wallpaper.
  await installGirl.click()
  await control('[data-id=anime-girl] .install[data-state=busy]').waitFor()
  await notice('「二次元少女」已安装')
  await control('[data-id=anime-girl] .install[data-state=installed]').waitFor()
  assert.equal(await control('[data-id=anime-girl] .install').isDisabled(), true)
  assert.equal(await page.locator('.whale-gallery-wall[data-current="anime-girl"]').count(), 0)

  // Applying an installed wallpaper reveals the installed details and the uninstall action.
  await control('[data-id=anime-girl] .choose').click()
  await page.waitForSelector('.whale-gallery-wall[data-current="anime-girl"]')
  await control('.preset-bar:not([hidden])').waitFor()
  assert.match(await control('.preset-summary').innerText(), /^已安装到本机/)
  assert.equal(await control('#presetInstall').isVisible(), false)
  assert.equal(await control('#presetRemove').isVisible(), true)

  // Uninstalling the active wallpaper confirms first, frees the file, and falls back.
  await control('#presetRemove').click()
  await control('#confirm[open]').waitFor()
  assert.equal(await control('#confirm h3').innerText(), '卸载这张动态壁纸？')
  await control('#remove').click()
  await notice('已卸载「二次元少女」，释放 24 KB')
  await page.waitForSelector('.whale-gallery-wall[data-current="deepseek"]')
  await control('[data-id=anime-girl] .install[data-state=idle]').waitFor()
  assert.ok(host.requests.includes('DELETE /whale-gallery/presets/anime-girl'))

  // Clicking an uninstalled card installs it and then applies it.
  await control('[data-id=anime] .choose').click()
  await control('[data-id=anime] .install[data-state=busy]').waitFor()
  await page.waitForSelector('.whale-gallery-wall[data-current="anime"]')
  await notice('已应用「二次元」')
  assert.ok(host.requests.includes('POST /whale-gallery/presets/anime/install'))

  // Installing can be cancelled while it is in progress.
  await control('[data-id=kitten] .install').click()
  await control('[data-id=kitten] .install[data-state=busy]').waitFor()
  assert.match(await control('[data-id=kitten] .install').innerText(), /取消安装/)
  await control('[data-id=kitten] .install').click()
  await notice('已取消安装「小猫」')
  await control('[data-id=kitten] .install[data-state=idle]').waitFor()
  assert.ok(host.requests.includes('POST /whale-gallery/presets/kitten/cancel'))

  // A remembered preset that is not installed shows "尚未安装" instead of failing,
  // and installing it resumes display automatically.
  await page.evaluate(() => {
    const key = 'dsh-whale-gallery:v1'
    const value = JSON.parse(localStorage.getItem(key))
    value.current = 'anime-girl'
    value.isEnabled = true
    localStorage.setItem(key, JSON.stringify(value))
  })
  await page.reload({ waitUntil: 'domcontentloaded' })
  await openGallery()
  await control('.mode').filter({ hasText: '尚未安装' }).waitFor()
  assert.equal(await control('#enabled').isChecked(), false)
  await control('[data-id=anime-girl] .install').click()
  await page.waitForSelector('.whale-gallery-wall[data-current="anime-girl"]')
  await notice('已应用「二次元少女」')
  assert.equal(await control('#enabled').isChecked(), true)
  assert.deepEqual(errors, [])
})

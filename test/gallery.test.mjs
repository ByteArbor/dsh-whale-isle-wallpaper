import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { createServer } from 'node:http'

test('bundled presets replace legacy wallpapers', async () => {
  const assets = await readdir('lib/assets')
  assert.equal(assets.filter((name) => /-sm\.[a-f0-9]{12}\.webp$/.test(name)).length, 20)
  // The popup backdrop is always bundled; the preset videos are Release assets and
  // may be absent from a source checkout (npm installs download them on demand).
  const videos = assets.filter((name) => /\.[a-f0-9]{12}\.mp4$/.test(name)).length
  assert.ok(videos === 15 || videos === 1, 'backdrop plus optional preset videos')
  assert.equal(assets.filter((name) => /\.[a-f0-9]{12}\.jpg$/.test(name)).length, 6)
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
    'bubbly-doll',
    'sakura-girl',
    'city-skyline',
    'jk-lilia',
    'cozy-portrait',
    'deepseek-chibi',
    'anime-street',
    'light-anime',
    'anime-basket',
  ]
  const videoIds = new Set([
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
    'deepseek-chibi',
    'anime-street',
    'light-anime',
    'anime-basket',
  ])
  let videos = 0
  const localVideos =
    (await readdir('lib/assets')).filter((name) => /\.[a-f0-9]{12}\.mp4$/.test(name)).length === 15
  for (const id of ids) {
    // Without local videos the server proxies the GitHub Release asset, which needs network.
    if (videoIds.has(id) && !localVideos) continue
    const res = await fetch(url + '/whale-gallery/preset/' + id, { method: 'HEAD' })
    assert.equal(res.status, 200, id)
    assert.ok(Number(res.headers.get('content-length')) > 50000, id)
    assert.equal(res.headers.get('accept-ranges'), 'bytes', id)
    if (!videoIds.has(id)) assert.equal(res.headers.get('content-type'), 'image/jpeg', id)
    else {
      assert.equal(res.headers.get('content-type'), 'video/mp4', id)
      videos++
    }
  }
  if (localVideos) {
    assert.equal(videos, videoIds.size)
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
  const fonts = await fetch(url + '/whale-gallery/fonts')
  assert.equal(fonts.status, 200)
  const fontBody = await fonts.json()
  assert.ok(Array.isArray(fontBody.fonts))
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
  'bubbly-doll',
  'sakura-girl',
  'city-skyline',
  'jk-lilia',
  'cozy-portrait',
  'deepseek-chibi',
  'anime-street',
  'light-anime',
  'anime-basket',
]
const fixtureVideoIds = new Set([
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
  'deepseek-chibi',
  'anime-street',
  'light-anime',
  'anime-basket',
])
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
      isVideo: fixtureVideoIds.has(id),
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
    if (req.url === '/whale-gallery/fonts' && (req.method ?? 'GET') === 'GET') {
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      res.end(
        JSON.stringify({
          fonts: [
            'Microsoft YaHei UI',
            'Microsoft YaHei',
            'Noto Sans SC',
            'Noto Serif SC',
            'Segoe UI',
            'Georgia',
            'KaiTi',
            'Consolas',
            'Cascadia Code',
            'LXGW WenKai',
          ],
        }),
      )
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
      res.end(`<!doctype html><html><head><style>
    body{margin:0;overflow:hidden;background:#0b1420;color:#e8f0fa;font:13px 'Segoe UI',sans-serif}
    [data-slot='root']{position:relative;display:flex;height:100vh}
    [data-slot='sidebar']{width:170px;flex:none;padding:16px;background:#102132}
    [data-slot='main']{flex:1;min-width:0;position:relative;display:block;padding:24px 0 24px 8px;background:#1d466e}
    [data-slot='main']>div{max-width:140px}
    [data-composer-card]{padding:24px;border-radius:20px;background:#e8f2fb;color:#12263d}
    #rightbar{width:min(600px,48vw);flex:none;display:none;flex-direction:column;min-height:0;min-width:0;overflow:hidden;background:#071321;border-left:1px solid #2a4260}
    #rightbar-pane{display:flex;flex:1;min-height:0;min-width:0;overflow:hidden}
    </style></head>
    <body><div data-slot="root">
    <aside data-slot="sidebar"><div><div>侧边栏</div><button id="fixture-new-chat" type="button">新对话</button></div><div>插件</div></aside>
    <main data-slot="main" data-phase="hero"><div data-composer-card>test</div></main>
    <section id="rightbar" data-rightbar-col data-slot="rightbar"><div id="rightbar-pane"></div></section>
    <div data-shell-overlay></div>
    </div><script>
    ${options.popup ? '' : 'window.open=()=>null'}
    const tabKinds=new Map(),tabBodies=new Map()
    let launcher
    const ensure=(kind)=>{
      const tab=tabKinds.get(kind)
      if(!tab)return
      const body=[...tabBodies.values()].find((entry)=>entry.key===tab.id)
      if(!body||body.mount)return
      const mount=document.createElement('div')
      mount.dataset.tabMount=kind
      mount.style.cssText='display:flex;flex:1;min-height:0;min-width:0;width:100%'
      mount.append(body.component({}))
      document.querySelector('#rightbar-pane').append(mount)
      body.mount=mount
    }
    const sidebarRight={
      openTab(kind){
        document.querySelector('#rightbar').style.display='flex'
        ensure(kind)
      },
      close(){ document.querySelector('#rightbar').style.display='none' }
    }
    const sidebarRightTabs={
      register(definition){
        tabKinds.set(definition.kind,definition)
        return ()=>tabKinds.delete(definition.kind)
      }
    }
    const layout={ closeRightbar(){ sidebarRight.close() } }
    const slots={
      inject:(name,fn)=>fn(),
      register:(config,Component)=>{
        if(config.name==='sidebar.right.pane.tab'){
          const entry={key:config.key,component:Component,mount:null}
          tabBodies.set(config.key,entry)
          return ()=>{ entry.mount?.remove(); tabBodies.delete(config.key) }
        }
        if(config.name==='sidebar.footer.action'){
          launcher?.remove()
          launcher=Component({wide:true,...config.inject()})
          document.querySelector('aside').append(launcher)
          return ()=>launcher.remove()
        }
        return ()=>{}
      }
    }
    const react={
      createElement:(type,props,...children)=>{
        const node=document.createElement(type)
        const refs=[]
        for(const [k,v] of Object.entries(props||{})){
          if(k==='onClick')node.onclick=v
          else if(k==='ref'){ if(typeof v==='function')refs.push(v) }
          else if(k==='style'&&v&&typeof v==='object')Object.assign(node.style,v)
          else if(k==='className')node.className=v
          else if(v===true)node.setAttribute(k,'')
          else if(v!==false&&v!=null)node.setAttribute(k,String(v))
        }
        const flat=children.flat(Infinity)
        for(const child of flat){
          if(child==null||child===false)continue
          node.append(child instanceof Node?child:document.createTextNode(String(child)))
        }
        for(const fn of refs)fn(node)
        return node
      },
      useRef:(initial)=>({current:initial})
    }
    const loader=()=>react
    loader.asset=ref=>ref
    window.__ModuleLoader__={load:({factory})=>{
      const plugin=factory(loader)
      window.__applyGallery=()=>plugin.apply({slots,sidebarRight,sidebarRightTabs,layout,on:(event,dispose)=>window.disposeGallery=dispose})
      window.__applyGallery()
    }}
    </script><script src="/client.js"></script></body></html>`)
      return
    }
    if (req.url === '/whale-gallery/background.mp4') {
      res.setHeader('Content-Type', 'video/mp4')
      res.end(await readFile('art/background.mp4'))
      return
    }
    const preset = /^\/whale-gallery\/preset\/([a-z0-9-]+)$/.exec(req.url ?? '')
    if (preset) {
      const value = state.get(preset[1])
      if (!value || !value.installed) {
        res.writeHead(404).end()
        return
      }
      if (!fixtureVideoIds.has(preset[1])) {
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
  assert.equal(sizes.length, 20)
  assert.ok(sizes.every((width) => width > 0))
  await control('#addMenu summary').click()
  assert.equal(await control('#import').isVisible(), true)
  assert.equal(await control('#collect').count(), 0)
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
  assert.equal(await control('.wg-shell').evaluate((el) => el.open), true)
  assert.equal(await control('.current-panel').isVisible(), true)
  assert.equal(await control('.wg-window-bg').count(), 1)
  // Card titles must keep their full line box: the cover button is anchored on aspect-ratio,
  // not on the absolute-fill 100% height that used to shrink the flex column and clip glyphs.
  const cardLine = await control('.wg-shell .grid article')
    .first()
    .evaluate((card) => {
      const name = card.querySelector('.name')
      return {
        height: name.getBoundingClientRect().height,
        line: parseFloat(getComputedStyle(name).lineHeight),
      }
    })
  assert.ok(cardLine.height + 0.5 >= cardLine.line, JSON.stringify(cardLine))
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
    // It must also not forward an all-zero colour, which Windows treats as an unset overlay and
    // paints with the opaque frame fallback (the dark block beside the caption buttons).
    await probe('rgba(0, 0, 0, 0.01)')
    const captionAlpha = await page.locator('#caption-probe').evaluate((node) => {
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = 1
      const context = canvas.getContext('2d', { willReadFrequently: true })
      context.fillStyle = getComputedStyle(node).backgroundColor
      context.fillRect(0, 0, 1, 1)
      return context.getImageData(0, 0, 1, 1).data[3]
    })
    assert.ok(captionAlpha > 0, 'caption overlay colour must survive canvas quantization')
    await click('#chatOnly')
    assert.equal(await fill(), '')
    await probe('rgb(34, 34, 34)')
    await click('#full')
    assert.match(await fill(), /^rgba\(/)
    // The sidebar hosts the titlebar's fixed collapse button. A backdrop-filter on its ancestor
    // would make the sidebar the button's containing block and push it out of the titlebar.
    assert.equal(
      await page.evaluate(
        () => getComputedStyle(document.querySelector('[data-slot="sidebar"] > div')).backdropFilter,
      ),
      'none',
    )
    await probe('rgba(0, 0, 0, 0.01)')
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
    await probe('rgba(0, 0, 0, 0.01)')
  })
  await t.test('composer caret stays visible and follows the editable text colour', async () => {
    await page.evaluate(() => {
      const card = document.createElement('div')
      card.id = 'composer-caret-card'
      card.dataset.composerCard = ''
      card.style.color = 'rgb(235, 242, 250)'
      const input = document.createElement('div')
      input.id = 'composer-caret-probe'
      input.dataset.composerInput = ''
      input.setAttribute('contenteditable', 'true')
      // DSH's author rule uses the fixed business-blue accent for the caret.
      input.style.caretColor = 'rgb(122, 170, 255)'
      const chip = document.createElement('div')
      chip.id = 'composer-chip-probe'
      chip.dataset.composerInput = ''
      chip.setAttribute('data-composer-chip-selected', '')
      chip.setAttribute('contenteditable', 'true')
      chip.style.caretColor = 'transparent'
      card.append(input, chip)
      document.body.append(card)
    })
    const caret = (id) =>
      page.locator('#' + id).evaluate((node) => getComputedStyle(node).caretColor)
    assert.equal(await caret('composer-caret-probe'), 'rgb(235, 242, 250)')
    // A themed text colour must carry over to the caret, not leave the hard-coded blue behind.
    await page
      .locator('#composer-caret-card')
      .evaluate((card) => (card.style.color = 'rgb(20, 42, 64)'))
    assert.equal(await caret('composer-caret-probe'), 'rgb(20, 42, 64)')
    // A selected command chip intentionally hides the caret; keep that host behaviour.
    assert.equal(await caret('composer-chip-probe'), 'rgba(0, 0, 0, 0)')
    await page.evaluate(() => document.querySelector('#composer-caret-card')?.remove())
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
    await click('.toggle')
    await notice('已关闭显示壁纸')
    await click('.toggle')
    await notice('已开启显示壁纸')
    await active('anime-girl')
  })
  await t.test('twenty bundled wallpapers and rapid selection', async () => {
    assert.equal(await control('article').count(), 20)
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
    assert.equal(await page.locator('.whale-gallery-wall video').count(), 1)
    await click('[data-tab=all]')
    await page.keyboard.press('ArrowRight')
    await active('anime-girl-2')
    await control('#blur').fill('6')
    await control('#visibility').fill('46')
    await control('select').selectOption('15')
  })
  await t.test('a stalled fade never blocks later wallpaper switches', async () => {
    await control('[data-tab=all]').click()
    await page.evaluate(() => {
      window.__galleryAnimate = Element.prototype.animate
      Element.prototype.animate = function () {
        return { finished: new Promise(() => {}), cancel() {} }
      }
    })
    await click('[data-id=deepseek] .choose')
    await active('deepseek')
    await click('[data-id=anime-girl] .choose')
    await active('anime-girl')
    await page.evaluate(() => {
      Element.prototype.animate = window.__galleryAnimate
      delete window.__galleryAnimate
    })
    await click('[data-id=deepseek] .choose')
    await active('deepseek')
    await oneLayer()
  })
  await t.test('a kept-alive hidden conversation never pins the wallpaper', async () => {
    await click('#chatOnly')
    await page.evaluate(() => {
      const old = document.querySelector('[data-phase]')
      if (!(old instanceof HTMLElement)) throw new Error('missing phase root')
      const fresh = document.createElement('main')
      fresh.dataset.phase = 'active'
      fresh.dataset.slot = 'main'
      fresh.innerHTML = '<div data-composer-card>test</div>'
      old.after(fresh)
      old.style.display = 'none'
    })
    await click('[data-id=anime-girl] .choose')
    await active('anime-girl')
    await oneLayer()
    const pinned = await page.evaluate(() => {
      const wall = document.querySelector('.whale-gallery-wall[data-current]')
      const old = document.querySelector('main[data-phase][style]')
      const fresh = document.querySelector('main[data-phase]:not([style])')
      return {
        connected: !!wall && wall.isConnected,
        inHiddenOld: !!wall && !!old && old.contains(wall),
        inFresh: !!wall && !!fresh && fresh.contains(wall),
      }
    })
    assert.deepEqual(pinned, { connected: true, inHiddenOld: false, inFresh: true })
    await page.evaluate(() => {
      const old = document.querySelector('[data-phase][style]')
      document.querySelector('main[data-phase]:not([style])')?.remove()
      if (old instanceof HTMLElement) old.style.display = ''
    })
    await click('[data-id=deepseek] .choose')
    await active('deepseek')
    await oneLayer()
  })
  await t.test('new built-in wallpapers carry a tuned appearance', async () => {
    await click('[data-id=bubbly-doll] .choose')
    await active('bubbly-doll')
    await page.waitForFunction(() => {
      const card = document.querySelector('[data-composer-card]')
      return card && getComputedStyle(card).backdropFilter.includes('22px')
    })
    const look = await page.locator('[data-composer-card]').first().evaluate((node) => {
      const style = getComputedStyle(node)
      return {
        backgroundImage: style.backgroundImage,
        borderRadius: style.borderRadius,
        color: style.color,
      }
    })
    assert.match(look.backgroundImage, /linear-gradient/)
    assert.equal(look.borderRadius, '24px')
    assert.equal(look.color, 'rgb(17, 52, 77)')
    assert.equal(
      await page.evaluate(
        () => getComputedStyle(document.querySelector('[data-slot="sidebar"] > div')).backdropFilter,
      ),
      'none',
    )
    await clickTool('theme')
    await control('.tw-editor').waitFor()
    assert.equal(await control('.tw-editor').getAttribute('data-scope'), 'one')
    await click('#back')
    await click('[data-id=deepseek] .choose')
    await active('deepseek')
    assert.doesNotMatch(
      await page
        .locator('[data-composer-card]')
        .first()
        .evaluate((node) => getComputedStyle(node).backdropFilter),
      /22px/,
    )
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
      await control('.tw-editor').waitFor()
      await control('#pick').waitFor()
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
    await control('.live-cover video').waitFor({ state: 'detached' })
    assert.equal(await page.locator('.whale-gallery-wall video').count(), 0)
  })

  await page.keyboard.press('Alt+Shift+w')
  await t.test('standalone window, workbench preview picking and style reset', async () => {
    const wall = page.locator('.whale-gallery-wall')
    const pickThemeComponent = async (name) => {
      await click('#componentTrigger')
      await control('#twSearch').fill(name)
      await control(`.tw-menu-option[data-option="${name}"]`).click()
      await control('#componentMenu').waitFor({ state: 'hidden' })
    }
    const blur = () =>
      page
        .locator('[data-composer-card]')
        .first()
        .evaluate((n) => getComputedStyle(n).backdropFilter)
    await click('#chatOnly')
    assert.equal(await page.locator('[data-phase]>.whale-gallery-wall').count(), 1)
    await click('#full')
    assert.equal(await wall.getAttribute('data-full'), '')
    await click('[data-id=vocaloid] .choose')
    await active('vocaloid')
    await oneLayer()
    await page.evaluate(() => {
      const main = document.querySelector('[data-slot="main"]')
      if (!main) throw new Error('missing main slot')
      const bubble = document.createElement('div')
      bubble.id = 'host-bubble'
      bubble.dataset.messageBubble = ''
      bubble.textContent = '真实消息气泡'
      const note = document.createElement('div')
      note.id = 'host-note'
      note.className = 'host-custom-note'
      note.setAttribute('aria-label', '自定义元素')
      note.textContent = '自定义元素'
      const grid = document.createElement('div')
      grid.className = 'market-grid'
      grid.innerHTML =
        '<div class="market-card"><button class="market-card-title" type="button">卡片一</button><span class="market-card-meta">第一个</span></div>' +
        '<div class="market-card"><button class="market-card-title" type="button">卡片二</button><span class="market-card-meta">第二个</span></div>'
      main.append(bubble, note, grid)
    })
    await clickTool('theme')
    // 独立窗口被拦截时使用非全屏的内嵌窗口兜底，主工作台仍然完整可见。
    const fallback = await page.locator('#whale-gallery-window-fallback').boundingBox()
    assert.ok(fallback && fallback.width < 1200 && fallback.x > 0 && fallback.y > 0)
    assert.equal(await control('.wg-shell').evaluate((el) => el.open), true)
    assert.equal(await control('#componentName').textContent(), '对话输入框')
    assert.equal(await control('#pick').getAttribute('aria-pressed'), 'false')
    const preview = control('.tw-viewport iframe')
    const frame = preview.contentFrame()
    await frame.locator('[data-slot=sidebar]').waitFor()
    await frame.locator('[data-slot=main]').waitFor()
    await frame.locator('.whale-gallery-wall').waitFor()
    assert.equal(await frame.locator('#whale-gallery, #whale-gallery-window-fallback, script').count(), 0)
    const pickPreview = async (selector) => {
      const [x, y] = await preview.evaluate((iframe, selector) => {
        const node = iframe.contentDocument.querySelector(selector)
        const rect = node.getBoundingClientRect()
        const bounds = iframe.getBoundingClientRect()
        return [
          bounds.left + ((rect.left + rect.width / 2) * bounds.width) / iframe.offsetWidth,
          bounds.top + ((rect.top + rect.height / 2) * bounds.height) / iframe.offsetHeight,
        ]
      }, selector)
      await page.mouse.click(x, y)
    }
    await pickPreview('#host-bubble')
    assert.equal(await control('#componentName').textContent(), '对话输入框')
    await click('#pick')
    assert.equal(await control('#pick').getAttribute('aria-pressed'), 'true')

    // 点选只在预览内生效，外部工作台保留正常操作。
    const bubble = page.locator('#host-bubble')
    await bubble.evaluate((node) => {
      node.onclick = () => {
        node.dataset.clicked = 'yes'
      }
    })
    await bubble.click()
    assert.equal(await bubble.getAttribute('data-clicked'), 'yes')
    assert.equal(await control('#componentName').textContent(), '对话输入框')
    assert.equal(await page.locator('#whale-gallery-picker').count(), 0)
    await click('#twZoomIn')
    await pickPreview('#host-bubble')
    assert.equal(await control('#componentName').textContent(), '点选 · 用户气泡')
    assert.equal(await control('.tw-ring').textContent(), '点选 · 用户气泡')
    assert.equal(await control('.tw-picked code').textContent(), '#host-bubble')
    await click('#twZoomFit')
    await click('#tabLight')
    await pickPreview('#host-note')
    assert.equal(await control('#tabAppearance').getAttribute('aria-selected'), 'true')
    assert.match(await control('#componentName').textContent(), /^点选 · /)
    assert.equal(await control('#picked').isVisible(), true)
    assert.equal(await control('.tw-picked-name').textContent(), '自定义元素')
    await pickPreview('[data-composer-card]')
    assert.equal(await control('#componentName').textContent(), '点选 · 对话输入框')
    // Picking a card/button must style only that element, never its whole region or sibling cards.
    await pickPreview('.market-grid .market-card:first-child .market-card-title')
    assert.match(await control('#componentName').textContent(), /^点选 · .*卡片一$/)
    assert.match(await control('.tw-picked-name').textContent(), /卡片一/)
    const uniqueCode = await control('.tw-picked code').textContent()
    assert.deepEqual(
      await page.evaluate((selector) => {
        const nodes = [...document.querySelectorAll(selector)]
        return { count: nodes.length, first: nodes[0] === document.querySelector('.market-card-title') }
      }, uniqueCode),
      { count: 1, first: true },
    )
    assert.equal(await control('.tw-ring').isVisible(), true)
    assert.match(await control('.tw-ring').textContent(), /卡片一/)
    await click('#glass')
    await page.waitForFunction(() => {
      const node = document.querySelector('.market-card-title')
      return node && getComputedStyle(node).backgroundImage.startsWith('linear-gradient(135deg,')
    })
    const cardButtons = await page.locator('.market-card-title').evaluateAll((nodes) =>
      nodes.map((node) => {
        const style = getComputedStyle(node)
        return { background: style.backgroundImage, radius: style.borderRadius }
      }),
    )
    assert.match(cardButtons[0].background, /^linear-gradient\(135deg,/)
    assert.equal(cardButtons[1].background, 'none')
    assert.notEqual(cardButtons[1].radius, cardButtons[0].radius)
    const previewButtons = await frame.locator('.market-card-title').evaluateAll((nodes) =>
      nodes.map((node) => getComputedStyle(node).backgroundImage),
    )
    assert.match(previewButtons[0], /^linear-gradient\(135deg,/)
    assert.equal(previewButtons[1], 'none')
    // The sidebar's 新对话 button belongs to 「侧栏按钮」: a picked component must repaint both
    // the real page and the preview, and the 清透 preset must still be a visible change.
    await pickPreview('#fixture-new-chat')
    assert.equal(await control('#componentName').textContent(), '点选 · 侧栏按钮')
    await click('#glass')
    await page.waitForFunction(() => {
      const node = document.querySelector('#fixture-new-chat')
      return node && getComputedStyle(node).backgroundImage.startsWith('linear-gradient(135deg,')
    })
    const newChat = await frame.locator('#fixture-new-chat').evaluate((node) => {
      const style = getComputedStyle(node)
      return {
        image: style.backgroundImage,
        radius: style.borderRadius,
        color: style.color,
        size: style.fontSize,
      }
    })
    assert.match(newChat.image, /^linear-gradient\(135deg,/)
    assert.equal(newChat.radius, '24px')
    assert.equal(newChat.color, 'rgb(11, 34, 57)')
    assert.equal(newChat.size, '15px')
    await click('#plain')
    await page.waitForFunction(() => {
      const node = document.querySelector('#fixture-new-chat')
      return node && getComputedStyle(node).borderRadius === '16px'
    })
    const clearChat = await page.locator('#fixture-new-chat').evaluate((node) => {
      const style = getComputedStyle(node)
      return {
        color: style.backgroundColor,
        image: style.backgroundImage,
        backdrop: style.backdropFilter,
      }
    })
    assert.equal(clearChat.color, 'rgba(255, 255, 255, 0.1)')
    assert.equal(clearChat.image, 'none')
    assert.match(clearChat.backdrop, /blur\(6px\)/)
    // Regression: after scrolling the editor, clicking a typography switch must not pull the
    // whole theme workspace upward. The visually hidden checkbox must stay anchored to its label
    // so focusing it does not trigger scroll-into-view on the overflow-hidden workspace.
    await control('#groupType .tw-group-head').click()
    await control('.tw-scroll').evaluate((node) => {
      node.scrollTop = node.scrollHeight
    })
    const layoutBeforeToggle = await control('.tw-layout').boundingBox()
    const typeToggle = control('label[for="inHasType"]')
    assert.ok(layoutBeforeToggle && (await typeToggle.isVisible()))
    await typeToggle.click()
    assert.equal(await control('#inHasType').isChecked(), true)
    assert.equal(
      await control('#inHasType').evaluate((node) => node === node.getRootNode().activeElement),
      true,
    )
    assert.deepEqual(await control('.tw-layout').boundingBox(), layoutBeforeToggle)
    assert.equal(
      await control('.theme-workspace').evaluate((node) => node.scrollTop),
      0,
    )
    // The font picker is a real searchable list (not a datalist filtered to the current value),
    // backed by the installed system fonts plus a curated fallback catalogue.
    await control('#inFont').click()
    await control('#fontMenu').waitFor()
    await control('#fontStatus').filter({ hasText: '已读取' }).waitFor()
    assert.ok((await control('.tw-font-option').count()) >= 10)
    await control('#inFont').fill('Noto')
    await page.waitForFunction(() => {
      const picker = document.querySelector('#whale-gallery')?.shadowRoot
      return picker?.querySelectorAll('.tw-font-option').length === 2
    })
    assert.deepEqual(
      await control('.tw-font-option').evaluateAll((nodes) => nodes.map((node) => node.dataset.font)),
      ['Noto Sans SC', 'Noto Serif SC'],
    )
    assert.doesNotMatch(
      await page
        .locator('#fixture-new-chat')
        .evaluate((node) => getComputedStyle(node).fontFamily),
      /Noto/,
    )
    await control('.tw-font-option[data-font="Noto Sans SC"]').click()
    assert.equal(await control('#fontMenu').isVisible(), false)
    assert.equal(await control('#inFont').inputValue(), 'Noto Sans SC')
    const pickedFont = await page.locator('#fixture-new-chat').evaluate((node) => {
      const style = getComputedStyle(node)
      return { family: style.fontFamily, size: style.fontSize }
    })
    assert.match(pickedFont.family, /Noto Sans SC/)
    assert.equal(pickedFont.size, '15px')
    assert.doesNotMatch(
      await page.locator('.market-card-title').nth(1).evaluate((node) => getComputedStyle(node).fontFamily),
      /Noto Sans SC/,
    )
    await typeToggle.click()
    assert.equal(await control('#inHasType').isChecked(), false)
    assert.deepEqual(await control('.tw-layout').boundingBox(), layoutBeforeToggle)
    await pickPreview('[data-composer-card]')
    assert.equal(await control('#componentName').textContent(), '点选 · 对话输入框')
    await page.keyboard.press('Escape')
    assert.equal(await control('#pick').getAttribute('aria-pressed'), 'false')
    await pickPreview('#host-bubble')
    assert.equal(await control('#componentName').textContent(), '点选 · 对话输入框')
    await click('#pick')

    // 预设和滑杆直接作用到真实页面。
    await click('#glass')
    await control('[role=status]').filter({ hasText: '已应用「深海玻璃」预设' }).waitFor()
    await page.waitForFunction(() => {
      const node = document.querySelector('[data-composer-card]')
      return node && getComputedStyle(node).backdropFilter.includes('22px')
    })
    assert.match(await blur(), /22px/)
    assert.match(
      await frame.locator('[data-composer-card]').evaluate((node) => getComputedStyle(node).backdropFilter),
      /22px/,
    )
    await page.evaluate(() => {
      const parent = document.querySelector('.whale-gallery-wall')?.parentElement
      parent?.classList.add('frame-probe')
      const style = document.createElement('style')
      style.id = 'frame-probe-style'
      style.textContent =
        '.frame-probe::before{content:"";position:absolute;inset:0 0 auto;height:40px;z-index:60}'
      document.head.append(style)
      const side = document.createElement('div')
      side.id = 'sidebar-probe'
      side.dataset.slot = 'sidebar'
      const inner = document.createElement('div')
      inner.id = 'sidebar-probe-inner'
      side.append(inner)
      document.body.append(side)
    })
    // Re-snapshot the preview so the probe strip (and its style) exists there too.
    await click('#twRefresh')
    // The caption strip is the frame's ::before, so the click lands on the frame element.
    const stripPoint = await preview.evaluate((iframe) => {
      const bounds = iframe.getBoundingClientRect()
      return [
        bounds.left + (20 * bounds.width) / iframe.offsetWidth,
        bounds.top + (12 * bounds.height) / iframe.offsetHeight,
      ]
    })
    await page.mouse.click(stripPoint[0], stripPoint[1])
    assert.equal(await control('#componentName').textContent(), '顶部操作栏')
    await pickThemeComponent('顶部操作栏')
    await click('#glass')
    assert.match(
      await page.evaluate(
        () => getComputedStyle(document.querySelector('.frame-probe'), '::before').backdropFilter,
      ),
      /blur\(22px\)/,
    )
    await pickThemeComponent('左侧边栏')
    await click('#glass')
    assert.match(
      await page.locator('#sidebar-probe-inner').evaluate((node) => getComputedStyle(node).backdropFilter),
      /blur\(22px\)/,
    )
    // The wallpaper's default tint in host.css must not swallow the component skin: the picked
    // sidebar background (and the chat background) have to repaint through !important.
    const sidebarLook = await page.evaluate(() => {
      const style = getComputedStyle(document.querySelector('[data-slot="sidebar"] > div'))
      return { image: style.backgroundImage, color: style.backgroundColor }
    })
    assert.match(sidebarLook.image, /^linear-gradient\(135deg,/)
    assert.equal(sidebarLook.color, 'rgba(0, 0, 0, 0)')
    await pickThemeComponent('聊天背景')
    await click('#glass')
    await page.waitForFunction(() => {
      const node = document.querySelector('[data-slot="main"]')
      return node && getComputedStyle(node).backgroundImage.startsWith('linear-gradient(135deg,')
    })
    assert.match(
      await page.locator('[data-slot="main"]').evaluate((node) => getComputedStyle(node).backgroundImage),
      /^linear-gradient\(135deg,/,
    )
    await click('#twRefresh')
    await pickPreview('[data-composer-card]')
    await page.evaluate(() => {
      document.querySelector('.frame-probe')?.classList.remove('frame-probe')
      document.querySelector('#frame-probe-style')?.remove()
      document.querySelector('#sidebar-probe')?.remove()
    })
    await control('[data-scope=one]').click()
    assert.equal(await control('.tw-editor').getAttribute('data-scope'), 'one')
    await control('[data-key=opacity]').fill('48')
    await click('#tabLight')
    await control('#inCount').fill('64')
    await control('.tw-kind[data-kind="星芒"]').click()
    await click('#tabAppearance')
    await control('[data-key=hasGradient]').check()
    await control('[data-key=fill2]').evaluate((node, value) => {
      node.value = value
      node.dispatchEvent(new Event('input', { bubbles: true }))
    }, '#ff3366')
    await control('#groupStroke .tw-group-head').click()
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
    await page.waitForTimeout(250)
    await capture('theme')
    await click('#saveTheme')
    await control('.panel').waitFor()
    await click('#close')
    await control('.panel').waitFor({ state: 'hidden' })
    await page.waitForTimeout(350)
    await capture('rail-library')
    assert.match(await blur(), /22px/)
    assert.equal(await wall.locator('i').count(), 64)
    assert.equal(await control('.tw-editor').count(), 0)
    await home()
    await active('vocaloid')
    assert.match(await blur(), /22px/)
    await page.keyboard.press('Alt+Shift+w')
    await control('.panel').waitFor()
    await click('#close')
    await control('.panel').waitFor({ state: 'hidden' })
    await active('vocaloid')
    await page.locator('.whale-gallery-launch').click()
    await control('.panel').waitFor()
    await click('[data-id=deepseek] .choose')
    await active('deepseek')
    assert.doesNotMatch(await blur(), /22px/)
    await click('[data-id=vocaloid] .choose')
    await active('vocaloid')
    assert.match(await blur(), /22px/)
    await clickTool('theme')
    await click('#unlink')
    await page.waitForFunction(() => {
      const node = document.querySelector('[data-composer-card]')
      return node && !getComputedStyle(node).backdropFilter.includes('22px')
    })
    assert.equal(await control('.tw-editor').getAttribute('data-scope'), 'all')
    await click('#back')
    await click('[data-id=deepseek] .choose')
    await active('deepseek')
  })

  await t.test('layers, drag, undo redo, PNG export, save and reopen project', async () => {
    await clickTool('studio')
    await control('.studio-selection').waitFor()
    assert.equal(await control('[data-shelf-body=元素] [data-add]').count(), 12)
    assert.equal(await control('textarea').inputValue(), '星海来信')
    const b = await control('canvas').boundingBox()
    const drag = async (x, y, dx, dy) => {
      await page.mouse.move(x, y)
      await page.mouse.down()
      await page.mouse.move(x + dx, y + dy, { steps: 6 })
      await page.mouse.up()
    }
    const dragCanvas = (x, y, dx, dy) =>
      drag(b.x + b.width * x, b.y + b.height * y, b.width * dx, b.height * dy)
    await page.mouse.dblclick(b.x + b.width * 0.175, b.y + b.height * 0.16)
    assert.equal(await control('textarea').evaluate((el) => el.matches(':focus')), true)
    await click('#cut')
    await control('#gradient').waitFor()
    assert.ok(await control('.photoOpts').isVisible())
    await click('#centerPhoto')
    await dragCanvas(0.7, 0.6, 0.1, -0.1)
    assert.equal(await control('[data-key=panX]').inputValue(), '10')
    assert.equal(await control('[data-key=panY]').inputValue(), '-10')
    await click('#undo')
    assert.equal(await control('[data-key=panX]').inputValue(), '0')
    await control('#bitmap').setInputFiles('test/photo.webp')
    await control('[data-key=flipX]').waitFor()
    await dragCanvas(0.5, 0.5, 0.2, 0.15)
    assert.equal(await control('[data-key=x]').inputValue(), '70')
    assert.equal(await control('[data-key=y]').inputValue(), '65')
    const corner = await control('[data-corner="2"]').boundingBox()
    const size = () => control('[data-key=size]').evaluate((el) => el.valueAsNumber)
    const original = await size()
    await drag(corner.x + corner.width / 2, corner.y + corner.height / 2, 22, 16)
    const resized = await size()
    assert.ok(resized > original)
    await click('#zoomIn')
    assert.equal(await control('#zoomValue').textContent(), '110%')
    await control('canvas').evaluate(
      (canvas, bytes) => {
        const transfer = new DataTransfer()
        transfer.items.add(new File([new Uint8Array(bytes)], 'drop.webp', { type: 'image/webp' }))
        const rect = canvas.getBoundingClientRect()
        canvas.dispatchEvent(
          new DragEvent('drop', {
            dataTransfer: transfer,
            clientX: rect.left + rect.width * 0.35,
            clientY: rect.top + rect.height * 0.4,
            bubbles: true,
            cancelable: true,
          }),
        )
      },
      Array.from(await readFile('test/photo.webp')),
    )
    await control('#layers>div').nth(2).waitFor()
    assert.equal(await control('[data-key=x]').inputValue(), '35')
    assert.equal(await control('[data-key=y]').inputValue(), '40')
    await click('#cut')
    await click('#zoomFit')
    await click('#layers>div:first-child [aria-label=锁定图层]')
    await dragCanvas(0.7, 0.65, -0.1, -0.1)
    assert.equal(await control('[data-key=x]').inputValue(), '70')
    await click('#layers>div:first-child [aria-label=解锁图层]')
    await click('[data-add=光晕]')
    await control('[data-key=x]').fill('28')
    await control('[data-key=y]').fill('43')
    await click('[data-add=文字]')
    await control('textarea').fill('星海来信\n夜航')
    await click('#fontPicker')
    await control('[data-key=font]').fill('SimSun')
    await control('[data-key=font]').press('Enter')
    await control('[data-key=weight]').fill('5')
    await click('label[title=下划线]')
    await dragCanvas(0.5, 0.5, -0.25, -0.31)
    await page.waitForTimeout(150)
    assert.equal(await control('[data-key=x]').inputValue(), '25')
    await click('#copy')
    await click('#undo')
    assert.equal(await control('#layers>div').count(), 4)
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
    assert.equal(await control('textarea').inputValue(), '星海来信\n夜航')
    assert.equal(await control('[data-key=font]').inputValue(), 'SimSun')
    assert.equal(await control('[data-key=underline]').isChecked(), true)
    await control('#layers .studio-layer-name').nth(2).click()
    assert.equal(await control('[data-key=x]').inputValue(), '70')
    assert.equal(await size(), resized)
    await click('#back')
    await click('[data-tab=works]')
    await click('.delete')
    await click('#remove')
    await active('deepseek')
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

test('native window reopens with a working DSH preview after closing during inspection', async (t) => {
  const host = await fixture({ popup: true })
  t.after(() => host.close())
  const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
  t.after(async () => await browser.close())
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const errors = []
  page.context().on('weberror', (event) => errors.push(event.error().message))
  page.context().setDefaultTimeout(8000)
  await page.goto(host.url)
  await page.locator('.whale-gallery-wall[data-current=deepseek]').waitFor({ state: 'attached' })
  for (const width of [1180, 900]) {
    const [popup] = await Promise.all([
      page.waitForEvent('popup'),
      page.locator('.whale-gallery-launch').click(),
    ])
    await popup.setViewportSize({ width, height: 720 })
    await popup.locator('#toolsMenu summary').click()
    await popup.locator('#theme').click()
    const preview = popup.locator('.tw-viewport iframe')
    await preview.contentFrame().locator('[data-slot=main]').waitFor()
    assert.equal(await popup.locator('#pick').getAttribute('aria-pressed'), 'false')
    await popup.locator('#pick').click()
    const rect = await preview.boundingBox()
    assert.ok(rect && rect.x > 0 && rect.x + rect.width <= width && rect.y + rect.height <= 720)
    await popup.mouse.click(rect.x + rect.width * 0.07, rect.y + rect.height / 2)
    assert.equal(await popup.locator('#componentName').textContent(), '点选 · 左侧边栏')
    await popup.close()
  }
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

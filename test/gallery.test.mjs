import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright-core'
import { createServer } from 'node:http'

test('wallpapers are downloaded online instead of bundled locally', async () => {
  const assets = await readdir('lib/assets')
  assert.equal(assets.filter((name) => /-sm\.[a-f0-9]{12}\.webp$/.test(name)).length, 38)
  // Only the UI background video is bundled; every wallpaper full-size asset is online-only.
  const videos = assets.filter((name) => /\.[a-f0-9]{12}\.mp4$/.test(name))
  assert.equal(videos.length, 1)
  assert.match(videos[0], /^background\./)
  assert.equal(assets.filter((name) => /\.(?:jpe?g|png)$/i.test(name)).length, 0)
  const meta = JSON.parse(await readFile('preset-meta.json', 'utf8'))
  const entries = Object.values(meta)
  assert.equal(entries.length, 38)
  assert.equal(entries.filter((entry) => entry.isVideo).length, 16)
  assert.equal(entries.filter((entry) => entry.release === true && !entry.isVideo).length, 16)
  for (const name of await readdir('art')) assert.equal(entries.some((entry) => entry.file === name), false, name)
  for (const entry of entries) assert.equal(assets.some((name) => name.startsWith(entry.file + '.') || name.startsWith(entry.file.replace(/\.\w+$/, '') + '.')), false, entry.file)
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
    'ember-bear',
    'mecha-neon',
    'crossing-anime',
    'whale-office',
    'lowlight-profile',
    'laptop-cat',
    'cool-ring',
    'night-dress',
    'wood-room',
    'headphone-cats',
    'paper-bag-cat',
    'stacked-cats',
    'windows-nebula',
    'alpine-mirror',
    'summer-tree',
    'lone-tree-night',
    'sky-pier',
    'orange-isle',
  ]
  const presets = await (await fetch(url + '/whale-gallery/presets')).json()
  assert.equal(presets.presets.length, 38)
  assert.ok(presets.presets.every((preset) => preset.installed === false && preset.bundled === false))
  assert.deepEqual(
    presets.presets.map((preset) => preset.id).sort(),
    [...ids].sort(),
  )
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
  'ember-bear',
  'mecha-neon',
  'crossing-anime',
  'whale-office',
  'lowlight-profile',
  'laptop-cat',
  'cool-ring',
  'night-dress',
  'wood-room',
  'headphone-cats',
  'paper-bag-cat',
  'stacked-cats',
  'windows-nebula',
  'alpine-mirror',
  'summer-tree',
  'lone-tree-night',
  'sky-pier',
  'orange-isle',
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
  'mecha-neon',
  'whale-office',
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
      res.end(await readFile('icon.png'))
      return
    }
    if (req.url.endsWith('.mp4')) {
      res.setHeader('Content-Type', 'video/mp4')
      res.end(await readFile('art/background.mp4'))
      return
    }
    const asset = req.url.match(
      /^\/plugins\/dsh-whale-isle-wallpaper\/assets\/([a-z0-9-]+\.[a-f0-9]{12}\.(?:webp|jpe?g|svg))$/,
    )
    if (asset || req.url === '/client.js') {
      res.setHeader(
        'Content-Type',
        asset
          ? asset[1].endsWith('.svg')
            ? 'image/svg+xml'
            : asset[1].endsWith('.webp')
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
    if (name === 'studio') {
      await click('#create')
      return
    }
    if (name === 'sync') {
      if (!(await control('#importMenu').evaluate((node) => node.open))) {
        await control('#importMenu').locator('summary').click()
      }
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
  await t.test('discovery previews keep the applied wallpaper and support search and favorites', async () => {
    assert.equal(await control('.current-meta h2').innerText(), '日落海岸')
    assert.equal(await control('.genres button').count(), 6)
    assert.equal(await control('.recent button').count(), presetIds.length + 13)
    assert.equal(await control('.latest-heading [data-route=latest]').count(), 0)
    const discoverIds = await control('.recent button').evaluateAll((nodes) =>
      nodes.map((node) => node.dataset.preview),
    )
    for (const id of presetIds) assert.ok(discoverIds.includes(id), id)
    assert.equal(await control('.related button').count(), 3)
    assert.doesNotMatch(await control('.panel').innerText(), /VIP|会员|登录|账号/)
    await click('#advance')
    assert.equal(await control('#advance').innerText(), '2/6')
    await click('[data-slide="0"]')
    await click('.recent [data-preview=anime]')
    assert.equal(await control('.current-meta h2').innerText(), '二次元')
    await active('deepseek')
    await click('#favCurrent')
    await click('.vista-nav [data-route=saved]')
    assert.equal(await control('article').getAttribute('data-id'), 'anime')
    await click('.favorite')
    await click('[data-route=discover]')
    await control('#searchWall').fill('暮光星河')
    assert.equal(await control('article').getAttribute('data-id'), 'vista-night')
    await control('#searchWall').fill('')
    await click('.genres [data-route=sea]')
    assert.ok((await control('article').count()) > 0)
    await click('[data-route=discover]')
    assert.equal(await control('.identity h1').innerText(), '鲸屿壁纸')
    assert.match(await control('.identity-kicker').innerText(), /WHALE ISLE WALLPAPER/)
    assert.ok(await control('.identity .vista-mark').isVisible())
    assert.equal(await control('.panel .topbar #create').count(), 0)
    assert.ok(await control('.vista-nav #create').isVisible())
    assert.equal(await control('#openSettings').count(), 0)
    assert.equal(await control('#wallSettings').count(), 0)
    assert.ok(await control('#close').isVisible())
  })
  await capture('discovery')
  await click('.vista-nav [data-route=hot]')
  const sizes = await control('.choose img').evaluateAll(async (images) => {
    await Promise.all(images.map((image) => image.decode()))
    return images.map((image) => image.naturalWidth)
  })
  assert.equal(sizes.length, 38)
  assert.ok(sizes.every((width) => width > 0))
  assert.equal(await control('.topbar #addMenu, .topbar #toolsMenu, .topbar #import, .topbar #sync, .topbar #theme').count(), 0)
  assert.equal(await control('.topbar .appbar-actions .round').count(), 1)
  assert.equal(await control('#notices').count(), 0)
  assert.equal(await control('#notices, #lastNotice, #wallCount, #usingCount').count(), 0)
  assert.equal(await control('#importMenu').evaluate((menu) => menu.open), false)
  await control('#importMenu > summary').click()
  assert.equal(await control('#import').isVisible(), true)
  assert.equal(await control('#sync').isVisible(), true)
  assert.equal(await control('#collect').count(), 0)
  assert.equal(await control('#theme').isVisible(), true)
  assert.equal(await control('.vista-nav #theme svg').count(), 1)
  assert.equal(await control('#importMenu > summary svg').count(), 2)
  assert.equal(await control('#importMenu .menu-item svg').count(), 2)
  await page.keyboard.press('Escape')
  assert.equal(await control('#importMenu').evaluate((menu) => menu.open), false)
  assert.equal(await control('dialog[open]').isVisible(), true)
  await page.mouse.move(438, 405)
  await page.waitForTimeout(330)
  for (const mark of [page.locator('.whale-gallery-mark'), control('.identity .vista-mark')]) {
    assert.equal(
      await mark.evaluate(async (img) => {
        await img.decode()
        return img.naturalWidth
      }),
      512,
    )
    assert.match(await mark.getAttribute('src'), /whale-mark\.[a-f0-9]{12}\.webp$/)
    assert.equal(
      await mark.evaluate((img) => getComputedStyle(img).backgroundColor),
      'rgba(0, 0, 0, 0)',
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
  // The normal catalog view is a larger four-column grid; compact mode remains denser.
  const catalogLayout = await control('.catalog .grid').evaluate((grid) => {
    const style = getComputedStyle(grid)
    const card = grid.querySelector('article')?.getBoundingClientRect()
    return {
      columns: style.gridTemplateColumns.split(' ').filter(Boolean).length,
      gap: parseFloat(style.columnGap),
      gridWidth: grid.getBoundingClientRect().width,
      cardWidth: card?.width ?? 0,
    }
  })
  assert.equal(catalogLayout.columns, 4, JSON.stringify(catalogLayout))
  assert.ok(catalogLayout.cardWidth >= 170, JSON.stringify(catalogLayout))
  assert.ok(
    Math.abs(catalogLayout.cardWidth - (catalogLayout.gridWidth - catalogLayout.gap * 3) / 4) < 2,
    JSON.stringify(catalogLayout),
  )
  await t.test('official categories, hot ordering, and my wallpapers', async () => {
    assert.deepEqual(
      await control('[data-tab]').evaluateAll((nodes) =>
        nodes.map((node) => [
          node.dataset.tab,
          node.firstChild?.textContent?.trim(),
          node.querySelector('small')?.textContent,
        ]),
      ),
      [
        ['hot', '热门', '38'],
        ['people', '人物', '7'],
        ['anime', '二次元', '20'],
        ['scenery', '风景', '5'],
        ['animals', '动物', '5'],
        ['minimal', '极简', '1'],
        ['saved', '收藏', '0'],
        ['downloaded', '已下载', '0'],
        ['works', '我的作品', '0'],
        ['synced', '已同步壁纸', '0'],
      ],
    )
    for (const removed of ['all', 'local', 'collected'])
      assert.equal(await control(`[data-tab=${removed}]`).count(), 0, removed)
    assert.equal(await control('.bar button[data-view=mine]').count(), 0)
    assert.equal((await control('.vista-nav [data-route=downloaded]').innerText()).trim(), '我的壁纸')
    assert.equal(await control('.mine-bar').isVisible(), false)
    assert.deepEqual(
      await control('.grid article').evaluateAll((nodes) =>
        nodes.slice(0, 6).map((node) => node.dataset.id),
      ),
      ['anime', 'vocaloid', 'genshin-blade', 'genshin-purple', 'anime-girl', 'fat-fish'],
    )
    await click('[data-tab=people]')
    assert.deepEqual(
      await control('.grid article').evaluateAll((nodes) => nodes.map((node) => node.dataset.id)),
      ['city-skyline', 'cozy-portrait', 'lowlight-profile', 'laptop-cat', 'cool-ring', 'night-dress', 'wood-room'],
    )
    const categoryIds = async () =>
      await control('.grid article').evaluateAll((nodes) => nodes.map((node) => node.dataset.id))
    await click('[data-tab=anime]')
    const animeIds = await categoryIds()
    assert.equal(animeIds.length, 20)
    for (const id of ['cartoon-3d', 'fat-fish', 'sakura-girl', 'light-anime', 'anime-basket', 'ember-bear', 'mecha-neon'])
      assert.ok(animeIds.includes(id), id)
    await click('[data-tab=minimal]')
    assert.deepEqual(await categoryIds(), ['windows-nebula'])
    await click('[data-tab=scenery]')
    const sceneryIds = await categoryIds()
    assert.equal(sceneryIds.length, 5)
    for (const id of ['sakura-girl', 'anime-basket']) assert.equal(sceneryIds.includes(id), false, id)
    await click('.vista-nav [data-route=downloaded]')
    await control('.mine-bar').waitFor()
    assert.equal(await control('#categoryBar').isVisible(), false)
    assert.equal(await control('.vista-nav [data-route=downloaded]').getAttribute('aria-current'), 'page')
    assert.equal(await control('[data-tab=people]').getAttribute('aria-pressed'), 'false')
    assert.equal(await control('[data-tab=downloaded]').getAttribute('aria-pressed'), 'true')
    assert.equal(await control('article').count(), 0)
    assert.match(await control('.empty').textContent(), /已下载的动态壁纸/)
    await click('[data-tab=works]')
    assert.equal(await control('[data-tab=works]').getAttribute('aria-pressed'), 'true')
    assert.equal(await control('.mine-bar-label').innerText(), '我的壁纸')
    assert.equal(await control('article').count(), 0)
    assert.match(await control('.empty').textContent(), /在工作台保存的作品/)
    await capture('my-works')
    await click('[data-tab=synced]')
    assert.equal(await control('[data-tab=synced]').getAttribute('aria-pressed'), 'true')
    assert.match(await control('.empty').textContent(), /Wallpaper Engine/)
    await click('.vista-nav [data-route=hot]')
    await control('.mine-bar').waitFor({ state: 'hidden' })
    assert.equal(await control('#categoryBar').isVisible(), true)
    assert.equal(await control('.vista-nav [data-route=hot]').getAttribute('aria-current'), 'page')
    assert.equal(await control('article').count(), 38)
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
    await active('anime-girl')
  })
  await t.test('thirty-eight wallpapers and rapid selection', async () => {
    assert.equal(await control('article').count(), 38)
    await click('[data-id=anime-girl] .choose')
    await active('anime-girl')
    await control('.grid').evaluate((grid) => {
      for (const id of ['fat-fish', 'deepseek-q', 'cartoon-3d', 'anime', 'kitten']) {
        grid.querySelector(`[data-id="${id}"] .choose`)?.click()
      }
    })
    await active('kitten')
    await oneLayer()
    await click('[data-id=kitten] .favorite')
    await click('[data-tab=saved]')
    assert.equal(await control('article').count(), 1)
    await click('.choose')
    await active('kitten')
    assert.equal(await page.locator('.whale-gallery-wall video').count(), 1)
    await click('[data-tab=hot]')
    await page.keyboard.press('ArrowRight')
    await active('deepseek-chibi')
  })
  await t.test('a stalled fade never blocks later wallpaper switches', async () => {
    await control('[data-tab=hot]').click()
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
  await t.test('a kept-alive hidden conversation never traps the full-window wallpaper', async () => {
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
    assert.deepEqual(pinned, { connected: true, inHiddenOld: false, inFresh: false })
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
  await t.test('every new wallpaper brings its own tuned appearance', async () => {
    const tuned = [
      ['ember-bear', '23px', 'rgb(59, 35, 24)', '26px'],
      ['mecha-neon', '22px', 'rgb(238, 248, 255)', '20px'],
      ['crossing-anime', '24px', 'rgb(35, 41, 45)', '22px'],
      ['whale-office', '24px', 'rgb(26, 42, 72)', '26px'],
      ['lowlight-profile', '22px', 'rgb(247, 235, 225)', '22px'],
      ['laptop-cat', '24px', 'rgb(50, 38, 31)', '24px'],
      ['cool-ring', '22px', 'rgb(34, 36, 41)', '20px'],
      ['night-dress', '22px', 'rgb(247, 244, 239)', '24px'],
      ['wood-room', '24px', 'rgb(53, 34, 22)', '24px'],
      ['headphone-cats', '23px', 'rgb(61, 46, 55)', '26px'],
      ['paper-bag-cat', '24px', 'rgb(58, 40, 27)', '26px'],
      ['stacked-cats', '22px', 'rgb(248, 241, 233)', '26px'],
      ['windows-nebula', '22px', 'rgb(239, 249, 255)', '22px'],
      ['alpine-mirror', '24px', 'rgb(38, 42, 66)', '24px'],
      ['summer-tree', '22px', 'rgb(23, 54, 46)', '24px'],
      ['lone-tree-night', '22px', 'rgb(250, 239, 234)', '24px'],
      ['sky-pier', '22px', 'rgb(18, 51, 78)', '24px'],
      ['orange-isle', '24px', 'rgb(61, 41, 19)', '24px'],
    ]
    const looks = new Set()
    for (const [id, blur, ink, radius] of tuned) {
      await click('[data-id=' + id + '] .choose')
      await active(id)
      await page.waitForFunction(
        ({ blur, ink }) => {
          const card = document.querySelector('[data-composer-card]')
          if (!card) return false
          const style = getComputedStyle(card)
          return style.backdropFilter.includes(blur) && style.color === ink
        },
        { blur, ink },
      )
      const look = await page.locator('[data-composer-card]').first().evaluate((node) => {
        const style = getComputedStyle(node)
        return {
          backgroundImage: style.backgroundImage,
          borderRadius: style.borderRadius,
          color: style.color,
          sidebarFilter: getComputedStyle(document.querySelector('[data-slot="sidebar"] > div'))
            .backdropFilter,
        }
      })
      assert.match(look.backgroundImage, /linear-gradient/, id)
      assert.equal(look.borderRadius, radius, id)
      assert.equal(look.color, ink, id)
      assert.equal(look.sidebarFilter, 'none', id)
      looks.add(look.backgroundImage + '|' + look.color + '|' + look.borderRadius)
    }
    assert.equal(looks.size, tuned.length)
    await click('[data-id=deepseek] .choose')
    await active('deepseek')
    await page.waitForFunction(
      () =>
        !getComputedStyle(document.querySelector('[data-composer-card]')).backdropFilter.includes(
          '23px',
        ),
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
    await click('.vista-nav [data-route=hot]')
    assert.equal(await control('[aria-pressed=true].favorite').count(), 1)
    await click('.vista-nav [data-route=downloaded]')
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
      await clickTool('theme')
      await control('.tw-editor').waitFor()
      await control('#pick').waitFor()
      await click('#back')
      await click('#close')
      await control('.live-cover video').waitFor({ state: 'detached' })
      await page.keyboard.press('Alt+Shift+w')
      await playing('.live-cover video')
      await click('.vista-nav [data-route=hot]')
      await click('[data-id=deepseek] .choose')
      await active('deepseek')
      await click('.vista-nav [data-route=downloaded]')
      await click('.choose')
      await page.waitForSelector('.whale-gallery-wall video')
      await oneLayer()
      await control('.choose[aria-pressed=true]').waitFor()
      await click('.delete')
      await click('#remove')
      await active('deepseek')
      await oneLayer()
      assert.equal(await page.locator('.whale-gallery-wall video').count(), 0)
    })
  await t.test('drop and remove, compact view', async () => {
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
    await click('.vista-nav [data-route=hot]')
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
    await click('.vista-nav [data-route=hot]')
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
    assert.equal(await control('[data-tab=works] small').innerText(), '1')
    assert.equal(await control('[data-tab=downloaded] small').innerText(), '0')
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
    await click('.vista-nav [data-route=downloaded]')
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
      await control('[data-tab=synced][aria-pressed=true]').waitFor()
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
      await control('article:nth-child(2) .choose').click()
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
      await click('.vista-nav [data-route=hot]')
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
        const key = 'dsh-whale-gallery:v1'
        const value = JSON.parse(localStorage.getItem(key))
        value.current = 'deepseek'
        value.isEnabled = true
        value.interval = 1
        localStorage.setItem(key, JSON.stringify(value))
      })
      await page.clock.install()
      await page.reload({ waitUntil: 'domcontentloaded' })
      await page.locator('.whale-gallery-launch').waitFor({ state: 'attached' })
      await page.locator('.whale-gallery-launch').click()
      await control('dialog[open]').waitFor()
      await active('deepseek')
      await click('#close')
      await control('.panel').waitFor({ state: 'hidden' })
      await page.waitForTimeout(150)
      await page.clock.fastForward(61000)
      await active('anime-girl')
      await page.evaluate(() => window.disposeGallery())
      assert.equal(await gallery.count(), 0)
      assert.equal(await page.locator('.whale-gallery-wall').count(), 0)
    })
  assert.deepEqual(errors, [])
})

test('whale-isle branding, sidebar actions and full English edition', async (t) => {
  const host = await fixture()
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
  assert.equal(await control('.identity h1').innerText(), '鲸屿壁纸')
  assert.equal(await control('.identity-kicker').innerText(), 'WHALE ISLE WALLPAPER')
  assert.ok(await control('.identity .vista-mark').isVisible())
  const launcherIcon = page.locator('.whale-gallery-mark')
  const launcherSize = await launcherIcon.boundingBox()
  assert.ok(launcherSize && launcherSize.width >= 30 && launcherSize.height >= 30)
  assert.equal(
    await launcherIcon.getAttribute('src'),
    await control('.identity .vista-mark').getAttribute('src'),
  )
  assert.equal(await control('.panel .topbar #create').count(), 0)
  assert.ok(await control('.vista-nav #create').isVisible())
  assert.equal(await control('#openSettings').count(), 0)
  assert.equal(await control('#wallSettings').count(), 0)
  assert.ok(await control('#close').isVisible())

  // International is a complete English edition, not another entry to Interface Style.
  await control('#appearance').click()
  assert.equal(await control('.wg-shell').getAttribute('lang'), 'en')
  assert.equal(await control('.panel').isVisible(), true)
  assert.equal(await control('.theme-workspace').count(), 0)
  assert.equal(await control('.tw-editor').count(), 0)
  assert.equal(await control('.vista-nav [data-route=discover]').innerText(), 'Discover')
  assert.equal(await control('.vista-nav [data-route=hot]').innerText(), 'Categories')
  assert.equal(await control('.vista-nav #create').innerText(), 'Create')
  assert.equal(await control('.vista-nav #theme').innerText(), 'Style')
  assert.equal(await control('#importMenu > summary').innerText(), 'Import')
  assert.equal(await control('#importMenu > summary').getAttribute('title'), 'Import wallpaper')
  assert.equal(await control('.section-heading h2').first().innerText(), 'Featured Wallpapers')
  assert.equal(await control('#searchWall').getAttribute('placeholder'), 'Search HD wallpapers')
  assert.equal(await control('.current-meta h2').innerText(), 'Sunset Coast')
  assert.match(await control('#appearance').innerText(), /Chinese/)
  assert.match(await control('#appearance').getAttribute('title'), /Switch to Chinese/)
  assert.equal(await page.locator('.whale-gallery-launch-label').innerText(), 'Whale Isle Wallpaper')
  await control('#searchWall').fill('ocean')
  await control('[data-id="vista-sea"]').waitFor()
  await control('#searchWall').fill('')
  await control('.vista-nav [data-route=hot]').click()
  await control('[data-id=anime-girl] .favorite').click()
  await notice('Saved “Anime Girl”')

  await control('#create').click()
  await control('.studio-workspace').waitFor()
  assert.equal(await control('.studio-header h1').innerText(), 'Wallpaper Studio')
  assert.equal(await control('.theme-workspace').count(), 0)
  await control('#back').click()
  await control('.panel').waitFor({ state: 'visible' })
  await control('#close').click()
  await control('.panel').waitFor({ state: 'hidden' })

  // The selected language survives a reload, and the toggle switches back cleanly.
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.locator('.whale-gallery-launch-label').waitFor({ state: 'attached' })
  assert.equal(await page.locator('.whale-gallery-launch-label').innerText(), 'Whale Isle Wallpaper')
  await openGallery()
  assert.equal(await control('.wg-shell').getAttribute('lang'), 'en')
  assert.equal(await control('.current-meta h2').innerText(), 'Sunset Coast')
  await control('#appearance').click()
  assert.equal(await control('.wg-shell').getAttribute('lang'), 'zh-CN')
  assert.equal(await control('.vista-nav [data-route=discover]').innerText(), '发现')
  assert.equal(await control('.vista-nav #create').innerText(), '制作壁纸')
  assert.equal(await control('.current-meta h2').innerText(), '日落海岸')
  await notice('已切换为中文界面')
  await control('#close').click()
  await control('.panel').waitFor({ state: 'hidden' })
  assert.deepEqual(errors, [])
})

test('discover defaults to the most-downloaded wallpapers, shows counts, and auto-rotates every five seconds', async (t) => {
  const host = await fixture()
  t.after(() => host.close())
  const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
  t.after(async () => await browser.close())
  const page = await browser.newPage({ locale: 'zh-CN', viewport: { width: 1440, height: 900 } })
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  page.setDefaultTimeout(12000)
  const gallery = page.locator('#whale-gallery')
  const control = (sel) => gallery.locator(sel)
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 20000 })
  await page.locator('.whale-gallery-launch').waitFor({ state: 'attached' })
  await page.locator('.whale-gallery-launch').click()
  await control('dialog[open]').waitFor()
  await control('.hero').waitFor()

  const top = [
    ['anime', '36'],
    ['vocaloid', '36'],
    ['genshin-blade', '29'],
    ['genshin-purple', '27'],
    ['anime-girl', '23'],
    ['fat-fish', '21'],
  ]
  assert.deepEqual(
    await control('.hero .pager [data-slide]').evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute('aria-label')),
    ),
    ['二次元', 'VOCALOID · 二次元', '原神 · 太刀 · 星空', '剑 · 原神 · 紫色', '二次元少女', '大肥鱼蓝瞳'],
  )
  assert.deepEqual(
    await control('.recent button').evaluateAll((nodes) =>
      nodes.slice(0, 6).map((node) => [
        node.dataset.preview,
        node.querySelector('.download-count-value')?.textContent,
      ]),
    ),
    top,
  )
  assert.deepEqual(
    await control('.hero-slide').evaluateAll((nodes) =>
      nodes.map((node) => Number(node.dataset.offset)).sort((a, b) => a - b),
    ),
    [-2, -1, 0, 1, 2, 3],
  )
  await page.waitForTimeout(750)
  const activeCard = await control('.hero-slide[data-offset="0"]').boundingBox()
  const sideCard = await control('.hero-slide[data-offset="-1"]').boundingBox()
  assert.ok(activeCard && sideCard)
  assert.ok(activeCard.width > sideCard.width * 1.15)
  assert.equal(await control('.hero-slide[data-offset="0"]').count(), 1)

  const counter = () => control('#advance').innerText()
  const counterChanged = (previous) =>
    page.waitForFunction(
      (prev) =>
        document.querySelector('#whale-gallery')?.shadowRoot?.querySelector('#advance')?.textContent !==
        prev,
      previous,
      { timeout: 8000, polling: 200 },
    )
  const first = await counter()
  await counterChanged(first)
  const second = await counter()
  const firstAdvanceAt = Date.now()
  assert.notEqual(second, first)
  await counterChanged(second)
  const elapsed = Date.now() - firstAdvanceAt
  assert.ok(elapsed >= 4000 && elapsed <= 7500, 'carousel interval was ' + String(elapsed) + 'ms')

  const activeIndex = Number(
    await control('.hero .pager [aria-pressed=true]').getAttribute('data-slide'),
  )
  assert.equal(
    await control('.hero-slide[data-offset="0"] .download-count-value').innerText(),
    top[activeIndex]?.[1],
  )
  assert.match(
    (await control('.hero-slide[data-offset="0"] .download-count').innerText()).replace(/\s+/g, ' ').trim(),
    /^下载量 \d+$/,
  )
  assert.equal(await control('.hero-slide[data-offset="0"] .download-count').getAttribute('title'), '下载量')
  assert.equal(await control('.hero-slide[data-offset="0"] .download-label').innerText(), '下载量')
  assert.equal(
    await control('.recent .download-label').count(),
    await control('.recent button').count(),
  )
  const heroArt = control('.hero-slide[data-offset="0"] .hero-art')
  assert.doesNotMatch(await heroArt.getAttribute('src'), /-sm\./)
  assert.ok(
    (await heroArt.evaluate(async (image) => {
      await image.decode()
      return image.naturalWidth
    })) >= 700,
  )
  assert.equal(
    await control('.recent .download-count').count(),
    await control('.recent button').count(),
  )

  const side = control('.hero-slide[data-offset="1"]')
  const sideIndex = await side.getAttribute('data-hero-index')
  const sideLabel = await side.getAttribute('aria-label')
  await side.click()
  await control('.wg-shell.details-open').waitFor()
  assert.equal(await control('.hero').getAttribute('data-index'), sideIndex)
  assert.equal(await control('.current-meta h2').innerText(), /「(.+)」/.exec(sideLabel ?? '')?.[1])
  await control('#closeDetails').click()

  await control('.recent button').first().click()
  await control('.wg-shell.details-open').waitFor()
  assert.equal(await control('.related .download-count').count(), 3)
  assert.ok(
    (await control('.related .download-count-value').allInnerTexts()).every((text) =>
      /^\d+$/.test(text),
    ),
  )

  await control('.vista-nav [data-route=hot]').click()
  assert.equal(await control('.bar button[data-view=mine]').count(), 0)
  assert.equal(await control('.grid article .download-count').count(), 38)
  assert.equal(await control('[data-id=anime] .download-count-value').innerText(), '36')
  assert.equal(await control('[data-id=deepseek] .download-count-value').innerText(), '0')
  assert.deepEqual(errors, [])
})

test('discover scrolls to its end message and offers a floating back-to-top button', async (t) => {
  const host = await fixture()
  t.after(() => host.close())
  const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
  t.after(async () => await browser.close())
  const page = await browser.newPage({ locale: 'zh-CN', viewport: { width: 1440, height: 900 } })
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  page.setDefaultTimeout(12000)
  const gallery = page.locator('#whale-gallery')
  const control = (sel) => gallery.locator(sel)
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 20000 })
  await page.locator('.whale-gallery-launch').waitFor({ state: 'attached' })
  await page.locator('.whale-gallery-launch').click()
  await control('dialog[open]').waitFor()
  await control('.hero').waitFor()

  const scroller = control('.library .scroll')
  const metrics = await scroller.evaluate((node) => ({
    scrollHeight: node.scrollHeight,
    clientHeight: node.clientHeight,
    overflowY: getComputedStyle(node).overflowY,
  }))
  assert.equal(metrics.overflowY, 'auto')
  assert.ok(metrics.scrollHeight > metrics.clientHeight + 30, JSON.stringify(metrics))
  assert.equal(await control('#backToTop').isVisible(), false)

  const box = await scroller.boundingBox()
  assert.ok(box)
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.wheel(0, 2000)
  await page.waitForFunction(
    () => {
      const root = document.querySelector('#whale-gallery')?.shadowRoot
      return (root?.querySelector('.library .scroll')?.scrollTop ?? 0) > 0
    },
    null,
    { timeout: 5000 },
  )
  await control('#backToTop').waitFor({ state: 'visible' })
  assert.equal(await control('#backToTop').getAttribute('title'), '回到顶部')
  await page.mouse.wheel(0, 6000)
  await page.waitForFunction(
    () => {
      const node = document.querySelector('#whale-gallery')?.shadowRoot?.querySelector('.library .scroll')
      return !!node && node.scrollTop >= node.scrollHeight - node.clientHeight - 2
    },
    null,
    { timeout: 5000 },
  )
  assert.ok(await control('.discover-end').isVisible())
  assert.equal((await control('.discover-end').innerText()).trim(), '已经到底啦~')

  await control('#backToTop').click()
  await page.waitForFunction(
    () => {
      const root = document.querySelector('#whale-gallery')?.shadowRoot
      return (root?.querySelector('.library .scroll')?.scrollTop ?? 0) === 0
    },
    null,
    { timeout: 5000 },
  )
  await control('#backToTop').waitFor({ state: 'hidden' })
  assert.deepEqual(errors, [])
})

test('wallpaper details slide in on click and can be closed at any time', async (t) => {
  const host = await fixture()
  t.after(() => host.close())
  const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
  t.after(async () => await browser.close())
  const page = await browser.newPage({ locale: 'zh-CN', viewport: { width: 1440, height: 900 } })
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  page.setDefaultTimeout(12000)
  const gallery = page.locator('#whale-gallery')
  const control = (sel) => gallery.locator(sel)
  const isOpen = () => control('.wg-shell').evaluate((node) => node.classList.contains('details-open'))
  const openGallery = async () => {
    await page.locator('.whale-gallery-launch').waitFor({ state: 'attached' })
    await page.locator('.whale-gallery-launch').click()
    await control('dialog[open]').waitFor()
  }
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 20000 })
  await openGallery()

  // Closed by default: the preview pane is inert, transparent and contributes no layout column.
  assert.equal(await isOpen(), false)
  assert.deepEqual(
    await control('.current-panel').evaluate((panel) => ({
      inert: panel.inert,
      hidden: panel.getAttribute('aria-hidden'),
      opacity: getComputedStyle(panel).opacity,
    })),
    { inert: true, hidden: 'true', opacity: '0' },
  )
  assert.match(
    await control('.panel > .workspace').evaluate((node) => getComputedStyle(node).transitionProperty),
    /grid-template-columns/,
  )
  assert.match(
    await control('.current-panel').evaluate((node) => getComputedStyle(node).transitionProperty),
    /opacity.*transform|transform.*opacity/,
  )
  await control('#featureHelp').click()
  assert.equal(await isOpen(), false)

  // Only clicking a wallpaper opens the pane; its close control is immediately available.
  const heroLabel = await control('.hero-slide[data-offset="0"]').getAttribute('aria-label')
  const heroName = /「(.+)」/.exec(heroLabel ?? '')?.[1]
  assert.ok(heroName)
  await control('.hero-slide[data-offset="0"]').click()
  await control('.wg-shell.details-open').waitFor()
  assert.equal(await control('.current-meta h2').innerText(), heroName)
  assert.equal(await control('.current-panel').evaluate((panel) => panel.inert), false)
  assert.equal(await control('#closeDetails').isVisible(), true)
  await control('#closeDetails').click()
  await page.waitForFunction(() => {
    const host = document.querySelector('#whale-gallery')
    const shell = host?.shadowRoot?.querySelector('.wg-shell')
    const panel = shell?.querySelector('.current-panel')
    return !!shell && !shell.classList.contains('details-open') && !!panel?.inert
  })
  assert.equal(await isOpen(), false)

  // Escape closes it, and switching sidebar tabs closes it as well.
  await control('.recent button').first().click()
  await control('.wg-shell.details-open').waitFor()
  await page.keyboard.press('Escape')
  await page.waitForFunction(() => {
    const shell = document.querySelector('#whale-gallery')?.shadowRoot?.querySelector('.wg-shell')
    return !!shell && !shell.classList.contains('details-open')
  })
  await control('.hero-slide[data-offset="0"]').click()
  await control('.wg-shell.details-open').waitFor()
  await control('.vista-nav [data-route=hot]').click()
  assert.equal(await isOpen(), false)
  await control('[data-id=anime-girl] .inspect').click()
  await control('.wg-shell.details-open').waitFor()
  assert.equal(await control('.current-meta h2').innerText(), '二次元少女')
  await control('#closeDetails').click()
  assert.equal(await isOpen(), false)
  assert.deepEqual(errors, [])
})

test('online wallpapers install only from the details panel before they can be applied', async (t) => {
  const host = await fixture({ onDemand: presetIds, installDelay: 160 })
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
  await page.waitForTimeout(400)

  // Nothing is applied on first launch: the default wallpaper is not installed yet.
  assert.equal(await page.locator('.whale-gallery-wall[data-current]').count(), 0)
  assert.equal(await control('.wg-shell').evaluate((node) => node.classList.contains('details-open')), false)
  await control('.vista-nav [data-route=hot]').click()
  assert.equal(await control('.grid .install').count(), 0)

  // Opening a card reveals details only. It must not start an install or apply anything.
  await control('[data-id=deepseek] .choose').click()
  await control('.wg-shell.details-open').waitFor()
  await control('.preset-bar:not([hidden])').waitFor()
  await page.waitForTimeout(220)
  assert.equal(await page.locator('.whale-gallery-wall[data-current]').count(), 0)
  assert.equal(host.requests.includes('POST /whale-gallery/presets/deepseek/install'), false)
  assert.equal(await control('#presetInstall').innerText(), '安装壁纸')
  assert.equal(await control('#downloadWall').isDisabled(), true)
  assert.equal(await control('#downloadWall span').innerText(), '下载到本地')
  assert.equal(await control('#applyWall').isDisabled(), true)
  assert.equal(await control('#presetRemove').isVisible(), false)

  // The dedicated install button downloads the static wallpaper. When it finishes,
  // its label becomes Installed and the separate download and apply actions unlock.
  await control('#presetInstall').click()
  await control('#presetInstall').filter({ hasText: '已安装' }).waitFor()
  assert.equal(await control('#presetInstall').isDisabled(), true)
  assert.match(await control('.preset-summary').innerText(), /^已安装到本机/)
  assert.equal(await control('#presetRemove').isVisible(), true)
  assert.equal(await control('#downloadWall').isDisabled(), false)
  assert.equal(await control('#applyWall').isDisabled(), false)
  assert.ok(host.requests.includes('POST /whale-gallery/presets/deepseek/install'))
  // DeepSeek is the remembered current wallpaper, so it resumes once installed.
  await page.waitForSelector('.whale-gallery-wall[data-current="deepseek"] img')
  await control('#closeDetails').click()
  assert.equal(await control('.wg-shell').evaluate((node) => node.classList.contains('details-open')), false)
  await control('.vista-nav [data-route=downloaded]').click()
  await control('[data-tab=downloaded][aria-pressed=true]').waitFor()
  assert.equal(await control('article').getAttribute('data-id'), 'deepseek')

  // A live wallpaper follows the same explicit flow, but installing it alone does not
  // replace the current wallpaper. Apply remains in charge of switching backgrounds.
  await control('.vista-nav [data-route=hot]').click()
  await control('[data-id=anime-girl] .choose').click()
  await control('.wg-shell.details-open').waitFor()
  await control('.preset-bar:not([hidden])').waitFor()
  await page.waitForTimeout(220)
  assert.equal(host.requests.includes('POST /whale-gallery/presets/anime-girl/install'), false)
  assert.equal(await control('#presetInstall').innerText(), '安装壁纸')
  assert.equal(await control('#downloadWall').isDisabled(), true)
  await control('#presetInstall').click()
  await control('#presetInstall').filter({ hasText: '已安装' }).waitFor()
  assert.ok(host.requests.includes('POST /whale-gallery/presets/anime-girl/install'))
  assert.equal(await page.locator('.whale-gallery-wall[data-current="anime-girl"]').count(), 0)
  assert.equal(await page.locator('.whale-gallery-wall[data-current="deepseek"]').count(), 1)
  assert.equal(await control('#applyWall').isDisabled(), false)
  await control('#applyWall').click()
  await page.waitForSelector('.whale-gallery-wall[data-current="anime-girl"] video')
  await notice('已应用「二次元少女」')
  await control('#closeDetails').click()
  assert.deepEqual(errors, [])
})

test('page switches and button presses animate smoothly, with a reduced-motion opt-out', async (t) => {
  const host = await fixture()
  t.after(() => host.close())
  const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
  t.after(async () => await browser.close())
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const gallery = page.locator('#whale-gallery')
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 20000 })
  await page.locator('.whale-gallery-launch').click()
  await gallery.locator('dialog[open]').waitFor()
  await gallery.locator('.vista-nav [data-route=hot]').click()

  // Switching a category replays a short content entrance on the result grid.
  await gallery.locator('[data-tab=anime]').click()
  assert.equal(
    await gallery
      .locator('.grid')
      .evaluate((node) => node.getAnimations().some((animation) => animation.id === 'wg-reveal')),
    true,
  )

  // Pressing any control eases its individual scale down and springs it back on release.
  const favorite = gallery.locator('[data-id=ember-bear] .favorite')
  await favorite.scrollIntoViewIfNeeded()
  const box = await favorite.boundingBox()
  assert.ok(box)
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.waitForTimeout(60)
  assert.ok(
    await favorite.evaluate((node) =>
      node.getAnimations().some((animation) => animation.playState === 'running'),
    ),
  )
  assert.notEqual(await favorite.evaluate((node) => getComputedStyle(node).scale), 'none')
  await page.mouse.move(8, 8)
  await page.mouse.up()
  await page.waitForTimeout(320)
  assert.equal(await favorite.evaluate((node) => getComputedStyle(node).scale), 'none')

  // The full-page editors (Style, Studio) fade and lift in when opened.
  await gallery.locator('#theme').click()
  await gallery.locator('.lab').waitFor()
  assert.match(
    await gallery.locator('.lab').evaluate((node) => getComputedStyle(node).animationName),
    /wg-page-in/,
  )
  await page.close()

  // Reduced motion removes both CSS and scripted animation.
  const calm = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  })
  await calm.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 20000 })
  await calm.locator('.whale-gallery-launch').click()
  const reduced = calm.locator('#whale-gallery')
  await reduced.locator('dialog[open]').waitFor()
  await reduced.locator('.vista-nav [data-route=hot]').click()
  await reduced.locator('[data-tab=anime]').click()
  assert.equal(await reduced.locator('.grid').evaluate((node) => node.getAnimations().length), 0)
  const calmFavorite = reduced.locator('[data-id=ember-bear] .favorite')
  await calmFavorite.scrollIntoViewIfNeeded()
  const calmBox = await calmFavorite.boundingBox()
  assert.ok(calmBox)
  await calm.mouse.move(calmBox.x + calmBox.width / 2, calmBox.y + calmBox.height / 2)
  await calm.mouse.down()
  await calm.waitForTimeout(60)
  assert.equal(await calmFavorite.evaluate((node) => getComputedStyle(node).scale), 'none')
  assert.equal(await calmFavorite.evaluate((node) => node.getAnimations().length), 0)
  await calm.mouse.move(8, 8)
  await calm.mouse.up()
})

test('preset install, cancel, uninstall and local download stay independent in the details panel', async (t) => {
  const host = await fixture({ onDemand: ['anime-girl', 'anime', 'kitten'], installDelay: 900 })
  t.after(() => host.close())
  const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
  t.after(async () => await browser.close())
  const page = await browser.newPage({ locale: 'zh-CN', viewport: { width: 1440, height: 900 } })
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  page.setDefaultTimeout(15000)
  const gallery = page.locator('#whale-gallery')
  const control = (sel) => gallery.locator(sel)
  const notice = (text) => control('[role=status]').filter({ hasText: text }).waitFor()
  const openGallery = async () => {
    await page.locator('.whale-gallery-launch').waitFor({ state: 'attached' })
    await page.locator('.whale-gallery-launch').click()
    await control('dialog[open]').waitFor()
    await control('.vista-nav [data-route=hot]').click()
  }

  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 20000 })
  await openGallery()
  await page.waitForSelector('.whale-gallery-wall[data-current="deepseek"]')
  assert.equal(await control('.grid .install').count(), 0)

  // Opening an uninstalled preset shows details only; no install request is sent.
  await control('[data-id=anime-girl] .choose').click()
  await control('.wg-shell.details-open').waitFor()
  await control('.preset-bar:not([hidden])').waitFor()
  await page.waitForTimeout(220)
  assert.equal(host.requests.includes('POST /whale-gallery/presets/anime-girl/install'), false)
  assert.equal(await control('#presetInstall').innerText(), '安装壁纸')
  assert.match(await control('#presetInstall').getAttribute('title'), /^安装 二次元少女（24 KB/)
  assert.equal(await control('#downloadWall').isDisabled(), true)
  assert.equal(await control('#applyWall').isDisabled(), true)
  assert.equal(await control('#presetRemove').isVisible(), false)

  // Installing flips the label to Installed, unlocks local download and Apply, and
  // reveals a red uninstall action without changing the current wallpaper.
  await control('#presetInstall').click()
  await control('#presetInstall').filter({ hasText: '已安装' }).waitFor()
  assert.equal(await control('#presetInstall').isDisabled(), true)
  assert.match(await control('.preset-summary').innerText(), /^已安装到本机/)
  assert.equal(await control('#presetRemove').isVisible(), true)
  const removeColor = await control('#presetRemove').evaluate((node) => {
    const match = getComputedStyle(node).color.match(/\d+/g) ?? []
    return match.slice(0, 3).map(Number)
  })
  assert.ok(removeColor[0] > removeColor[1] + 40 && removeColor[0] > removeColor[2] + 40, String(removeColor))
  assert.equal(await control('#downloadWall').isDisabled(), false)
  assert.equal(await control('#downloadWall span').innerText(), '下载到本地')
  assert.equal(await control('#applyWall').isDisabled(), false)
  assert.equal(await page.locator('.whale-gallery-wall[data-current="anime-girl"]').count(), 0)
  assert.equal(await page.locator('.whale-gallery-wall[data-current="deepseek"]').count(), 1)

  // Download to local is its own action: it saves a file without applying the wallpaper.
  const [saved] = await Promise.all([
    page.waitForEvent('download'),
    (async () => {
      await control('#downloadWall').click()
      await notice('已发起下载「二次元少女」')
    })(),
  ])
  assert.equal(saved.suggestedFilename(), '二次元少女.mp4')
  assert.equal(await page.locator('.whale-gallery-wall[data-current="anime-girl"]').count(), 0)
  assert.equal(await control('.wg-shell').evaluate((node) => node.classList.contains('details-open')), true)
  // Apply switches the wallpaper only after installation.
  await control('#applyWall').click()
  await page.waitForSelector('.whale-gallery-wall[data-current="anime-girl"] video')
  await notice('已应用「二次元少女」')

  // A completed install appears under My Wallpapers → Downloaded.
  await control('#closeDetails').click()
  await control('.vista-nav [data-route=downloaded]').click()
  await control('.mine-bar').waitFor()
  await control('[data-tab=downloaded][aria-pressed=true]').waitFor()
  assert.equal(await control('article').count(), 1)
  assert.equal(await control('article').getAttribute('data-id'), 'anime-girl')
  await control('.vista-nav [data-route=hot]').click()

  // Uninstalling the active wallpaper confirms first, frees the file, and falls back.
  await control('[data-id=anime-girl] .choose').click()
  await page.waitForSelector('.whale-gallery-wall[data-current="anime-girl"]')
  await control('.preset-bar:not([hidden])').waitFor()
  assert.equal(await control('#presetInstall').innerText(), '已安装')
  assert.equal(await control('#presetRemove').isVisible(), true)
  await control('#presetRemove').click()
  await control('#confirm[open]').waitFor()
  assert.equal(await control('#confirm h3').innerText(), '卸载这张壁纸？')
  await control('#remove').click()
  await notice('已卸载「二次元少女」，释放 24 KB')
  await page.waitForSelector('.whale-gallery-wall[data-current="deepseek"]')
  assert.ok(host.requests.includes('DELETE /whale-gallery/presets/anime-girl'))
  await control('#closeDetails').click()
  await control('.vista-nav [data-route=hot]').click()
  await control('[data-id=anime-girl] .choose').click()
  await control('.wg-shell.details-open').waitFor()
  await control('.preset-bar:not([hidden])').waitFor()
  assert.equal(await control('#presetInstall').innerText(), '安装壁纸')
  assert.equal(await control('#downloadWall').isDisabled(), true)
  await control('#closeDetails').click()

  // Installing can be cancelled while it is in progress.
  await control('[data-id=kitten] .choose').click()
  await control('.wg-shell.details-open').waitFor()
  await control('.preset-bar:not([hidden])').waitFor()
  await control('#presetInstall').click()
  await control('#presetInstall').filter({ hasText: '取消安装' }).waitFor()
  await control('#presetInstall').click()
  await notice('已取消安装「小猫」')
  await control('#presetInstall').filter({ hasText: '安装壁纸' }).waitFor()
  assert.ok(host.requests.includes('POST /whale-gallery/presets/kitten/cancel'))
  await control('#closeDetails').click()

  // A remembered current preset that is not installed still resumes after
  // installing it explicitly from the details panel.
  await page.evaluate(() => {
    const key = 'dsh-whale-gallery:v1'
    const value = JSON.parse(localStorage.getItem(key))
    value.current = 'anime-girl'
    value.isEnabled = true
    localStorage.setItem(key, JSON.stringify(value))
  })
  await page.reload({ waitUntil: 'domcontentloaded' })
  await openGallery()
  await notice('尚未安装')
  const installsBefore = host.requests.filter(
    (line) => line === 'POST /whale-gallery/presets/anime-girl/install',
  ).length
  await control('[data-id=anime-girl] .choose').click()
  await control('.wg-shell.details-open').waitFor()
  await control('.preset-bar:not([hidden])').waitFor()
  await page.waitForTimeout(200)
  assert.equal(
    host.requests.filter((line) => line === 'POST /whale-gallery/presets/anime-girl/install').length,
    installsBefore,
  )
  await control('#presetInstall').click()
  await page.waitForSelector('.whale-gallery-wall[data-current="anime-girl"] video')
  await notice('已应用「二次元少女」')
  await control('#closeDetails').click()
  assert.deepEqual(errors, [])
})

test('wallpaper studio exposes the new pages, AI placeholder and works header', async (t) => {
  const host = await fixture()
  t.after(() => host.close())
  const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
  t.after(async () => await browser.close())
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 20000 })
  await page.locator('.whale-gallery-launch').click()
  const gallery = page.locator('#whale-gallery')
  const control = (sel) => gallery.locator(sel)
  await control('dialog[open]').waitFor()
  const fallback = page.locator('#whale-gallery-window-fallback')
  const galleryBox = await fallback.boundingBox()
  await control('#create').click()
  await control('.studio-selection').waitFor()

  // The workbench gets a wider window than the gallery instead of inheriting its original size.
  const studioBox = await fallback.boundingBox()
  assert.ok(studioBox.width > galleryBox.width + 200, JSON.stringify({ galleryBox, studioBox }))
  assert.ok(studioBox.x < galleryBox.x - 100, JSON.stringify({ galleryBox, studioBox }))
  assert.ok(studioBox.height >= galleryBox.height, JSON.stringify({ galleryBox, studioBox }))
  assert.ok(studioBox.x >= 8 && studioBox.x + studioBox.width <= 1432)
  assert.ok(studioBox.y >= 8 && studioBox.y + studioBox.height <= 892)

  // The left rail collapses smoothly, frees its column for the editor, and can be expanded again.
  const rail = control('#studioRail')
  const railToggle = control('#studioRailToggle')
  const pages = control('.studio-pages')
  assert.equal(
    await railToggle.evaluate(
      (element) =>
        element.closest('.studio-topbar') === null &&
        element.parentElement?.classList.contains('studio-main') === true &&
        element.previousElementSibling?.id === 'studioRail' &&
        element.nextElementSibling?.classList.contains('studio-pages') === true,
    ),
    true,
  )
  assert.equal(await railToggle.locator('svg rect').count(), 0)
  assert.equal(await railToggle.locator('svg path').count(), 1)
  const toggleOffset = await control('.studio-main').evaluate((main) => {
    const toggle = main.querySelector('#studioRailToggle')
    if (!toggle) return Number.POSITIVE_INFINITY
    const mainRect = main.getBoundingClientRect()
    const toggleRect = toggle.getBoundingClientRect()
    return Math.abs(
      toggleRect.top + toggleRect.height / 2 - (mainRect.top + mainRect.height / 2),
    )
  })
  assert.ok(toggleOffset < 2, String(toggleOffset))
  const railBefore = (await rail.boundingBox()).width
  const pagesBefore = (await pages.boundingBox()).width
  const toggleWidth = (await railToggle.boundingBox()).width
  assert.equal(await railToggle.getAttribute('aria-expanded'), 'true')
  assert.equal(await rail.evaluate((element) => element.inert), false)
  const railMotion = await rail.evaluate((element) => {
    const style = getComputedStyle(element)
    return {
      durations: style.transitionDuration.split(',').map((value) => parseFloat(value)),
      properties: style.transitionProperty,
    }
  })
  assert.ok(railMotion.durations.some((value) => value > 0), JSON.stringify(railMotion))
  assert.match(railMotion.properties, /width/)
  await railToggle.click()
  await page.waitForFunction(() => {
    const host = document.querySelector('#whale-gallery')?.shadowRoot
    const element = host?.querySelector('#studioRail')
    return (
      element !== null &&
      element.getBoundingClientRect().width < 1 &&
      host?.querySelector('#studioRailToggle')?.getAttribute('aria-expanded') === 'false'
    )
  })
  assert.equal(await rail.evaluate((element) => element.inert), true)
  const pagesCollapsed = (await pages.boundingBox()).width
  assert.ok(
    pagesCollapsed > pagesBefore + railBefore - toggleWidth - 2,
    JSON.stringify({ pagesBefore, pagesCollapsed, railBefore, toggleWidth }),
  )
  await railToggle.click()
  await page.waitForFunction(() => {
    const host = document.querySelector('#whale-gallery')?.shadowRoot
    const element = host?.querySelector('#studioRail')
    return (
      element !== null &&
      element.getBoundingClientRect().width > 40 &&
      host?.querySelector('#studioRailToggle')?.getAttribute('aria-expanded') === 'true'
    )
  })
  assert.equal(await rail.evaluate((element) => element.inert), false)

  assert.deepEqual(await control('.studio-rail button').allInnerTexts(), ['首页', '素材库', 'AI生成', '作品'])
  await control('#aiGenerate').click()
  assert.equal(await control('[role=status]').innerText(), '正在全力开发中.....')
  assert.equal(await control('.studio-app').getAttribute('data-page'), 'home')

  await control('[data-studio-page=library]').click()
  assert.equal(await control('#studioHeading').innerText(), '素材库')
  assert.equal(await control('.studio-material').count(), 10)
  const layersBefore = await control('#layers>div').count()
  await control('.studio-material-pick').first().click()
  await page.waitForFunction(
    (before) =>
      (document.querySelector('#whale-gallery')?.shadowRoot?.querySelectorAll('#layers>div').length ??
        0) > before,
    layersBefore,
  )
  assert.equal(await control('.studio-app').getAttribute('data-page'), 'home')

  // Dirty edits require confirmation before leaving the workbench.
  await control('#back').click()
  await control('#studioConfirm[open]').waitFor()
  assert.match(await control('#studioConfirmText').innerText(), /未保存/)
  await control('#studioConfirmCancel').click()
  assert.equal(await control('#studioConfirm').evaluate((dialog) => dialog.open), false)
  assert.equal(await control('.studio-app').getAttribute('data-page'), 'home')

  await control('[data-studio-page=works]').click()
  assert.equal(await control('#studioHeading').innerText(), '我的作品')
  assert.match(await control('#studioSubline').innerText(), /^共 \d+ 件作品$/)
  assert.equal(await control('#worksSearch').isVisible(), true)
  assert.equal(await control('#worksSort').isVisible(), true)
  assert.equal(await control('[data-work-density]').count(), 2)
  assert.equal(await control('#workBatch').innerText(), '批量管理')
  assert.equal(await control('#newWork').innerText(), '新建作品')
  await control('#newWork').click()
  await control('#studioConfirm[open]').waitFor()
  assert.match(await control('#studioConfirmText').innerText(), /尚未保存/)
  await control('#studioConfirmCancel').click()
  assert.equal(await control('.studio-app').getAttribute('data-page'), 'works')
  await control('#newWork').click()
  await control('#studioConfirmOk').click()
  assert.equal(await control('.studio-app').getAttribute('data-page'), 'home')
  assert.equal(await control('#title').inputValue(), '新作品')
  await control('#back').click()
  await control('.workspace').waitFor()
  const restoredBox = await fallback.boundingBox()
  assert.ok(Math.abs(restoredBox.width - galleryBox.width) < 2, JSON.stringify({ galleryBox, restoredBox }))
  assert.ok(Math.abs(restoredBox.x - galleryBox.x) < 2, JSON.stringify({ galleryBox, restoredBox }))
  assert.ok(Math.abs(restoredBox.y - galleryBox.y) < 2, JSON.stringify({ galleryBox, restoredBox }))
})

test('wallpaper studio guards drafts, preview state and work deletion', async (t) => {
  const host = await fixture()
  t.after(() => host.close())
  const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
  t.after(async () => await browser.close())
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 20000 })
  await page.locator('.whale-gallery-launch').click()
  const gallery = page.locator('#whale-gallery')
  const control = (sel) => gallery.locator(sel)
  await control('dialog[open]').waitFor()
  await control('#create').click()
  await control('.studio-selection').waitFor()

  await control('[data-add="文字"]').click()
  assert.match(await control('#studioState').innerText(), /未保存/)
  // A static canvas has nothing to preview; choosing a motion restores the preview controls.
  await control('[data-side-motion="静态"]').click()
  assert.equal(await control('#previewMotion').isDisabled(), true)
  assert.equal(await control('#sidePreviewMotion').isDisabled(), true)
  await control('[data-side-motion="漂浮"]').click()
  assert.equal(await control('#previewMotion').isDisabled(), false)
  assert.equal(await control('#sidePreviewMotion').isDisabled(), false)

  await control('#saveArt').click()
  await control('.workspace').waitFor()
  await control('[role=status]').filter({ hasText: '作品和图层已保存' }).waitFor()
  await control('#create').click()
  await control('.studio-selection').waitFor()
  await control('[data-studio-page=works]').click()
  const card = control('.studio-work-card').first()
  await card.waitFor()
  const before = await control('.studio-work-card').count()
  assert.ok(before >= 1)

  await card.locator('[data-work-delete]').click()
  await control('#studioConfirm[open]').waitFor()
  assert.match(await control('#studioConfirmTitle').innerText(), /移除/)
  await control('#studioConfirmCancel').click()
  assert.equal(await control('.studio-work-card').count(), before)
  await card.locator('[data-work-delete]').click()
  await control('#studioConfirmOk').click()
  await page.waitForFunction(
    (count) =>
      (document.querySelector('#whale-gallery')?.shadowRoot?.querySelectorAll('.studio-work-card')
        .length ?? -1) < count,
    before,
  )
  assert.equal(await control('#worksEmpty').isVisible(), true)
  await control('[data-studio-page=home]').click()
  await control('#back').click()
  await control('.workspace').waitFor()
})

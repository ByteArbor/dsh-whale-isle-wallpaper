import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'

const bundledCatalog = JSON.parse(await readFile('catalog.json', 'utf8'))
const presetMeta = JSON.parse(await readFile('preset-meta.json', 'utf8'))
export const presetIds = Object.keys(presetMeta)
export const presetCount = presetIds.length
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
      isVideo: presetMeta[id].isVideo,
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
    if (req.url?.startsWith('/whale-gallery/catalog')) {
      const snapshot = options.catalog?.(req.url) ?? { catalog: bundledCatalog, archived: [] }
      if (snapshot.status) res.statusCode = snapshot.status
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify(snapshot))
      return
    }
    if (req.url?.startsWith('/whale-gallery/thumbnail/')) {
      res.setHeader('Content-Type', 'image/webp')
      res.end(await readFile('test/photo.webp'))
      return
    }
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
    const presetAction =
      /^\/whale-gallery\/presets\/([a-z0-9-]+)(?:\/(install|cancel|pause|resume))?$/.exec(req.url ?? '')
    if (presetAction) {
      const [, id, verb] = presetAction
      const value = state.get(id)
      if (!value) {
        res.writeHead(404).end()
        return
      }
      if (verb === 'pause' && req.method === 'POST') {
        clearInterval(timers.get(id))
        timers.delete(id)
        value.state = 'paused'
        res.end(JSON.stringify({ paused: true }))
        return
      }
      if ((verb === 'install' || verb === 'resume') && req.method === 'POST') {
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
      if (!presetMeta[preset[1]].isVideo) {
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

export async function setupBrowser(t, options = {}) {
  const externalUrl = options.useHost && process.env.DSH_GALLERY_URL
  const host = externalUrl ? { url: externalUrl, close: () => {} } : await fixture(options)
  t.after(() => host.close())
  const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
  t.after(async () => await browser.close())
  const page = await browser.newPage({ locale: 'zh-CN', viewport: { width: 1440, height: 900 } })
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  page.setDefaultTimeout(12000)
  const gallery = page.locator('#whale-gallery')
  const control = (sel) => gallery.locator(sel)
  t.after(() => assert.deepEqual(errors, []))
  return { browser, host, page, gallery, control }
}

export async function setupGallery(t) {
  const { host, page, gallery, control } = await setupBrowser(t, { useHost: true })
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

  const openGallery = async () => {
    await page.locator('.whale-gallery-launch').click()
    await control('dialog[open]').waitFor()
  }
  return { page, gallery, control, click, clickTool, active, oneLayer, home, capture, openGallery }
}

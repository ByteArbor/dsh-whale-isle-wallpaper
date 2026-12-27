import type { CategoryKey, Wallpaper } from './library'
import { categories } from './library'
import { labelsFor } from './discover'

const paths = {
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20Z',
  gear: 'M9 4l1-2h4l1 2 2 1 2-.5 2 3-1 2 .5 2L22 13l-1 4-2.5.2-1.5 1.5-.5 2.3-4 .8-1.5-2-2-.6-2.5.6-2.5-3 1-2L4 13l-2-1 1-4 2-.5 1.5-1.7V4zM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  monitor: 'M4 3h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V5q0-2 2-2ZM12 17v4m-4 0h8',
  bulb: 'M9 18h6M10 21h4M9 16c0-3-3-3-3-7a6 6 0 1 1 12 0c0 4-3 4-3 7M10 9l2 2 2-2m-2 2v5M2 8H1M4 3 3 2m17 1 1-1m1 6h1M4 14l-1 1m17-1 1 1',
  person: 'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 7 0 0 1 16 0',
  cat: 'M3 12 4 3l5 4q3-1 6 0l5-4 1 9q2 9-9 9T3 12ZM8 12h.2m7.8 0h.2M10 15q2 2 4 0',
  hills: 'M2 18 5 6q1-3 4-3h6q3 0 4 3l3 12q0 3-4 3H6q-4 0-4-3ZM5 16l4-4 4 4 4-3 2 2',
  tiles: 'M5 2h4q1 0 1 2v4q0 2-2 2H5q-3 0-3-2V5q0-3 3-3Zm11 0h4q2 0 2 2v4q0 2-2 2h-4q-2 0-2-2V4q0-2 2-2ZM4 14h4q2 0 2 2v4q0 2-2 2H4q-2 0-2-2v-4q0-2 2-2Zm12 0h4q2 0 2 2v4q0 2-2 2h-4q-2 0-2-2v-4q0-2 2-2Z',
  picture: 'M3 4h18v16H3zM3 17l5-5 4 4 4-5 5 6M11 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0',
  gradient: 'M3 3h18v18H3ZM3 21 21 3M8 21 21 8M13 21l8-8M18 21l3-3',
  sticker: 'M21 12v1l-8 8h-1a9 9 0 1 1 9-9ZM13 21v-5q0-3 3-3h5M8 9h.2M14 9h.2M8 13q1 1 2 1',
  sparkle: 'M12 2Q13 11 22 12Q13 13 12 22Q11 13 2 12Q11 11 12 2Z',
  line: 'M5 19 19 5M7 19a2 2 0 1 1-4 0 2 2 0 0 1 4 0M21 5a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  wave: 'M2 10Q7 4 12 10T22 10M2 16Q7 10 12 16T22 16',
  keyboard: 'M2 5h20v14H2zM6 9h.4m3.6 0h.4m3.6 0h.4m3.6 0h.4M7 15h10',
  text: 'M4 7V4h16v3M12 4v16m-4 0h8',
  circle: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0',
  diamond: 'M12 2 22 12 12 22 2 12Z',
  square: 'M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3Z',
  sun: 'M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  star: 'm12 2 3 7 7 .5-5.5 5 1.8 7L12 18l-6.3 3.5 1.8-7-5.5-5L9 9z',
  triangle: 'M12 3 2 20h20Z',
  layers: 'm12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  eye: 'M2 12Q12-3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  hide: 'M3 3l18 18M9 5q7-2 13 7l-3 4M5 8l-3 4q6 9 13 7',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 14v3',
  unlock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0M12 14v3',
  up: 'M12 20V4m-7 7 7-7 7 7',
  down: 'M12 4v16m-7-7 7 7 7-7',
  copy: 'M9 9h12v12H9zM5 15H3V3h12v2',
  undo: 'M4 11h10a6 6 0 0 1 0 12M9 6l-5 5 5 5',
  redo: 'M20 11H10a6 6 0 0 0 0 12M15 6l5 5-5 5',
  download: 'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
  minus: 'M5 12h14',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
  target: 'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0M12 2v5m0 10v5M2 12h5m10 0h5',
  brush: 'M8 13 18 3q3-2 3 2l-9 11M3 21q2-1 2-4a4 4 0 1 1 7 2q-2 3-9 2z',
  zoom: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-7-3v6M7 10h6m2 5 6 6',
  style: 'M3 7h5m4 0h9M3 17h10m4 0h4M12 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm5 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  pen: 'm3 21 5-1L21 7l-4-4L4 16zM14 6l4 4M6 3v6M3 6h6m9 10v5m-2.5-2.5h5',
  box: 'M3 19V5h7l2 3h9v11H3Zm9-8v5m-2.5-2.5h5',
  plus: 'M12 5v14M5 12h14',
  close: 'M6 6l12 12M18 6 6 18',
  left: 'm15 5-7 7 7 7',
  right: 'm9 5 7 7-7 7',
  heart: 'M12 20S2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-10 12-10 12Z',
  remove: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6m4-6v6',
  check: 'm5 12 4 4L19 6',
  pause: 'M8 5v14M16 5v14',
  play: 'M7 4v16l13-8Z',
  preview: 'M3 9V4h5M16 4h5v5M3 15v5h5M16 20h5v-5',
  clock: 'M12 7v5l3 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
  shuffle: 'M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3-1 5-3M14 9c1-2 2-3 4-3h3m-3-3 3 3-3 3',
  chevron: 'm6 9 6 6 6-6',
  info: 'M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20ZM12 11v6M12 7.5v.01',
  upload: 'M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4',
}
export function icon(name: keyof typeof paths): string {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="${paths[name]}"/></svg>`
}
export function button(id: string, iconName: keyof typeof paths, label: string): string {
  return `<button class="round" id="${id}" aria-label="${label}" title="${label}">${icon(iconName)}</button>`
}
export const logo = `<img class="logo brand" src="${resolveAsset('whale-mark.webp')}" alt="鲸屿壁纸">`
function more(route: string, label: string): string {
  return `<button class="see-more" data-route="${route}" aria-label="查看更多${label}">查看更多${icon('right')}</button>`
}

const categoryIcons: Record<CategoryKey, keyof typeof paths> = {
  people: 'person',
  anime: 'sparkle',
  scenery: 'hills',
  animals: 'cat',
  minimal: 'circle',
}

const categoryCards = categories.map(({ key, label }) =>
  `<button data-route="${key}"><img alt=""><span>${icon(categoryIcons[key])}<span>${label}<small></small></span></span></button>`,
).join('')

export function paintCategory(card: HTMLElement, items: Wallpaper[]): void {
  const cover = items[0]
  const image = find(card, 'img', HTMLImageElement)
  find(card, 'small').textContent = String(items.length) + '张'
  image.hidden = !cover
  if (cover) showThumbnail(image, cover.thumbnail)
  else image.removeAttribute('src')
}

// The official Whale Isle icon is the single brand mark used throughout the plugin.
const mark = `<img class="vista-mark" src="${resolveAsset('whale-mark.webp')}" alt="" aria-hidden="true">`

export const template = `<dialog class="wg-shell" aria-label="鲸屿壁纸">
 <video class="wg-window-bg" autoplay muted loop playsinline preload="metadata" aria-hidden="true"><source src="/whale-gallery/background.mp4" type="video/mp4"></video>
 <section class="panel">
  <header class="topbar">
   <div class="identity" title="鲸屿壁纸 · Whale Isle Wallpaper" data-i18n-skip>${mark}<div class="identity-text"><h1>鲸屿壁纸</h1><span class="identity-kicker" lang="en">WHALE ISLE WALLPAPER</span></div></div>
   <label class="library-search">${icon('search')}<input type="search" id="searchWall" placeholder="搜索高清壁纸" aria-label="搜索壁纸、分类或风格"></label>
    <div class="appbar-actions">
     <input id="files" type="file" multiple accept=".png,.jpg,.jpeg,.gif,.webp,.avif,.mp4,.webm" hidden>
    ${button('close','close','关闭鲸屿壁纸')}
   </div>
  </header>
  <div class="workspace">
   <nav class="vista-nav" aria-label="主导航">
    <button data-route="discover">${icon('star')}发现</button>
    <button data-route="hot">${icon('tiles')}分类</button>
    <button data-route="saved">${icon('heart')}收藏</button>
    <button data-route="downloaded">${icon('download')}我的壁纸</button>
    <button id="create" class="nav-create" type="button" title="制作壁纸">${icon('pen')}<span>制作壁纸</span></button>
    <button id="theme" type="button" title="界面样式">${icon('style')}<span class="nav-label" data-i18n-skip><span class="lang-zh">界面样式</span><span class="lang-en">Style</span></span></button>
    <details class="menu nav-import" id="importMenu">
     <summary title="导入壁纸">${icon('upload')}<span class="nav-label" data-i18n-skip><span class="lang-zh">导入壁纸</span><span class="lang-en">Import</span></span>${icon('chevron')}</summary>
     <div class="menu-panel">
      <button class="menu-item" id="import">${icon('upload')}<span><b>导入本地文件</b><small>选择图片、GIF、MP4 或 WebM，也可以直接拖入</small></span></button>
      <button class="menu-item" id="sync">${icon('shuffle')}<span><b>Wallpaper Engine 同步</b><small>读取本机 Steam 中已安装的壁纸项目</small></span></button>
     </div>
    </details>
    <span>主题风格</span>
    <button id="appearance" type="button" title="切换至国际版（全英文界面）" aria-label="切换至国际版（全英文界面）">${icon('globe')}<span class="nav-label" data-i18n-skip><span class="lang-zh">国际版</span><span class="lang-en">Chinese</span></span><span class="lang-chip" aria-hidden="true" data-i18n-skip><span class="lang-zh">EN</span><span class="lang-en">ZH</span></span></button>
   </nav>
   <section class="library" aria-label="壁纸库">
    <div class="scroll">
     <div class="discover">
      <div class="section-heading featured-heading"><h2>精选壁纸</h2><button id="featureHelp" aria-label="精选壁纸使用说明">?</button>${more('featured','精选壁纸')}</div>
      <div class="hero" aria-label="精选壁纸轮播">
       <div class="hero-flow"></div>
       <div class="pager" aria-label="选择精选壁纸"></div>
       <button id="advance" aria-label="下一张精选壁纸"></button>
      </div>
      <div class="section-heading"><h3>壁纸分类</h3>${more('hot','壁纸分类')}</div>
      <div class="tile-row genres">${categoryCards}</div>
       <div class="section-heading latest-heading"><h3>热门壁纸</h3>
        <div class="catalog-tools">
         <label title="打开图库时每天检查一次"><input type="checkbox" id="catalogAuto"><span>自动更新</span></label>
         <button type="button" id="catalogRefresh">检查更新</button>
         <select id="catalogSort" aria-label="壁纸排序"><option value="popular">热门</option><option value="newest">最新</option></select>
        </div>
       </div>
       <div class="tile-row recent"></div>
      </div>
      <div class="discover-end" hidden><span>已经到底啦~</span></div>
     <section class="catalog">
      <div class="library-head"><h2 id="resultTitle">壁纸库</h2>
       <div class="density">${button('normal', 'picture', '大图浏览')}${button('dense', 'grid', '紧凑浏览')}</div>
      </div>
    <div class="bar" id="categoryBar" aria-label="壁纸分类">
     <button data-tab="hot">热门<small></small></button>${categories.map(({ key, label }) => `<button data-tab="${key}">${label}<small></small></button>`).join('')}<button data-tab="saved">收藏<small></small></button>
    </div>
    <div class="bar mine-bar" aria-label="我的壁纸分类" hidden>
     <span class="mine-bar-label">我的壁纸</span>
     <button data-tab="downloaded">已下载<small></small></button><button data-tab="works">我的作品<small></small></button><button data-tab="synced">已同步壁纸<small></small></button>
    </div>

      <div class="grid"></div><div class="empty"></div>
     </section>
    </div>
    <button id="backToTop" class="back-to-top" type="button" aria-label="回到顶部" title="回到顶部" hidden>${icon('up')}</button>
   </section>
   <aside class="current-panel" aria-label="壁纸预览" inert aria-hidden="true">
    <button id="closeDetails" class="round" type="button" aria-label="关闭详情" title="关闭详情">${icon('close')}</button>
    <div class="inspector-view" tabindex="-1">
     <div class="stage">
      <div class="cover"></div><div class="live-cover"></div><div class="stage-shade"></div><div class="wg-stars"></div>
      <div class="current-meta"><h2></h2><button id="stageFavorite" aria-label="收藏预览壁纸">${icon('heart')}</button></div>
     </div>
     <div class="meta-tags"></div>
     <div class="primary-actions">
      <button id="presetInstall" type="button">${icon('download')}<span>安装壁纸</span></button>
      <button id="downloadWall">${icon('download')}<span>下载到本地</span></button>
      <button id="favCurrent" aria-pressed="false">${icon('heart')}<span>收藏</span></button>
      <button id="applyWall">${icon('monitor')}<span>应用</span></button>
     </div>
     <div class="preset-bar" hidden>
      <span class="preset-summary"></span><span class="spacer"></span>
      <button class="preset-action" id="presetPause" type="button" hidden>暂停下载</button>
      <button class="preset-action" id="presetRemove" type="button">卸载</button>
     </div>
     <div class="section-heading"><h3>壁纸信息</h3></div>
     <dl class="facts">
      <div><dt>分辨率</dt><dd id="stageRes"></dd></div>
      <div><dt>格式</dt><dd id="fileType"></dd></div>
      <div><dt>大小</dt><dd id="fileSize"></dd></div>
      <div><dt>标签</dt><dd class="description"></dd></div>
     </dl>
     <div class="section-heading"><h3>相关推荐</h3>${more('related','相关壁纸')}</div>
     <div class="tile-row related"></div>
     <button class="explore" data-route="featured">${icon('bulb')}<span>喜欢这张壁纸？<small>探索更多精美壁纸</small></span>${icon('right')}</button>
    </div>
   </aside>
  </div>
  <footer>高清壁纸让每一天更美好</footer>
  <div class="drop">松开即可导入图片或视频</div>
 </section>
 <section class="lab"></section>
 <div role="status"></div>
 <dialog id="confirm"><h3>移除这张壁纸？</h3><p></p><div><button id="cancel">取消</button><button id="remove">移除</button></div></dialog>
</dialog>`

export function makeCard(item: Wallpaper, isSaved: boolean): HTMLElement {
  const card = document.createElement('article')
  card.dataset.id = item.id
  card.innerHTML = `<button class="choose"><img loading="lazy" alt=""><span class="tick">${icon('check')}</span>
 ${item.isVideo ? '<span class="video">' + icon('play') + '</span>' : ''}<span class="download-count" aria-label="下载量" title="下载量">${icon('download')}<span class="download-label">下载量</span><b class="download-count-value"></b></span></button>
 <span class="name"></span><small class="dimensions"></small>
 <button class="inspect round" aria-label="预览壁纸" title="预览壁纸">${icon('eye')}</button>
 <button class="favorite round">${icon('heart')}</button>
  ${item.source ? '' : '<button class="delete round">' + icon('remove') + '</button>'}`
  showThumbnail(find(card, 'img', HTMLImageElement), item.thumbnail)
  addNewBadge(card, item)
  find(card, '.name').textContent = item.name
  find(card, '.dimensions').textContent = String(item.width) + ' × ' + String(item.height)
  find(card, '.download-count-value').textContent = String(item.downloads ?? 0)
  find(card, '.inspect').setAttribute('aria-label', '预览 ' + item.name)
  const choice = find(card, '.choose')
  choice.title = item.name
  choice.setAttribute('aria-label', '应用 ' + item.name)
  const favorite = find(card, '.favorite')
  favorite.setAttribute('aria-pressed', String(isSaved))
  favorite.title = isSaved ? '取消收藏' : '收藏'
  favorite.setAttribute('aria-label', favorite.title + ' ' + item.name)
  if (!item.source) {
    const trash = find(card, '.delete')
    trash.title = '移除'
    trash.setAttribute('aria-label', '移除 ' + item.name)
  }
  return card
}
// The gallery can move into a popup whose elements use a different set of DOM constructors.
function isKind<T extends HTMLElement>(element: Element | null, kind: new () => T): element is T {
  if (element instanceof kind) return true
  const view = element?.ownerDocument.defaultView
  const localKind: unknown = view && Reflect.get(view, kind.name)
  return typeof localKind === 'function' && element instanceof localKind
}
export function find(root: ParentNode, selector: string): HTMLElement
export function find<T extends HTMLElement>(root: ParentNode, selector: string, kind: new () => T): T
export function find(
  root: ParentNode,
  selector: string,
  kind: new () => HTMLElement = HTMLElement,
): HTMLElement {
  const element = root.querySelector(selector)
  if (!isKind(element, kind)) throw new Error('Missing UI element ' + selector)
  return element
}

export function paintTiles(row: HTMLElement, items: Wallpaper[], saved: string[]): void {
  row.replaceChildren(...items.map((item) => {
    const tile = row.ownerDocument.createElement('button')
    tile.dataset.preview = item.id
    tile.title = '预览「' + item.name + '」'
    tile.setAttribute('aria-label', tile.title)
    const isRelated = row.classList.contains('related')
    tile.innerHTML =
      '<img alt=""><span>' +
      (isRelated ? icon('heart') : '') +
      '<b></b></span><span class="download-count" aria-label="下载量" title="下载量">' +
      icon('download') +
      '<span class="download-label">下载量</span><b class="download-count-value"></b></span>'
    showThumbnail(find(tile, 'img', HTMLImageElement), item.thumbnail)
    if (!isRelated) addNewBadge(tile, item)
    find(tile, 'b').textContent = isRelated ? item.name : (labelsFor(item)[0] ?? item.name)
    find(tile, '.download-count-value').textContent = String(item.downloads ?? 0)
    tile.classList.toggle('is-saved', saved.includes(item.id))
    return tile
  }))
}

function showThumbnail(image: HTMLImageElement, url: string): void {
  image.loading = 'lazy'
  image.onerror = () => {
    image.onerror = null
    image.src = resolveAsset('vista-sunset.webp')
  }
  image.src = url
}

function addNewBadge(container: HTMLElement, item: Wallpaper): void {
  if (item.publishedAtMs === undefined || item.archived) return
  const now = Date.now()
  const expiresAt = item.publishedAtMs + 24 * 60 * 60 * 1000
  if (now < item.publishedAtMs || now >= expiresAt) return
  const badge = container.ownerDocument.createElement('em')
  badge.className = 'new-badge'
  badge.dataset.expiresAt = String(expiresAt)
  badge.textContent = 'NEW'
  container.append(badge)
}

export function renderFeatured(root: ShadowRoot, items: Wallpaper[]): void {
  const flow = find(root, '.hero-flow')
  const pager = find(root, '.hero .pager')
  flow.replaceChildren()
  pager.replaceChildren()
  for (const [index, item] of items.entries()) {
    const button = flow.ownerDocument.createElement('button')
    button.type = 'button'
    button.className = 'hero-slide'
    button.dataset.preview = item.id
    button.dataset.heroIndex = String(index)
    button.setAttribute('aria-label', '预览精选壁纸「' + item.name + '」')
    button.innerHTML = '<img class="hero-art" alt="" draggable="false"><span class="download-count" aria-label="下载量" title="下载量">' +
      icon('download') + '<span class="download-label">下载量</span><b class="download-count-value"></b></span>'
    showThumbnail(find(button, 'img', HTMLImageElement), item.hero ?? item.thumbnail)
    find(button, '.download-count-value').textContent = String(item.downloads ?? 0)
    flow.append(button)
    const dot = pager.ownerDocument.createElement('button')
    dot.dataset.slide = String(index)
    dot.setAttribute('aria-label', item.name)
    pager.append(dot)
  }
}

export function paintHero(root: ShadowRoot, index: number): void {
  const count = root.querySelectorAll('.hero-slide').length
  if (!count) return
  const hero = find(root, '.hero')
  const active = ((index % count) + count) % count
  hero.dataset.index = String(active)
  for (const slide of hero.querySelectorAll<HTMLElement>('.hero-slide')) {
    const slideIndex = Number(slide.dataset.heroIndex) || 0
    let offset = (slideIndex - active + count) % count
    if (offset > count / 2) offset -= count
    slide.dataset.offset = String(offset)
    slide.classList.toggle('is-active', slideIndex === active)
    slide.tabIndex = slideIndex === active ? 0 : -1
    slide.setAttribute('aria-current', String(slideIndex === active))
  }
  find(hero, '#advance').textContent = String(active + 1) + '/' + String(count)
  for (const dot of hero.querySelectorAll<HTMLElement>('[data-slide]'))
    dot.setAttribute('aria-pressed', String(Number(dot.dataset.slide) === active))
}

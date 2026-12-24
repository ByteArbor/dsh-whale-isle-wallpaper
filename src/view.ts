import type { Wallpaper } from './library'
import { intervals } from './library'

const paths = {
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
}
export function icon(name: keyof typeof paths): string {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="${paths[name]}"/></svg>`
}
export function button(id: string, iconName: keyof typeof paths, label: string): string {
  return `<button class="round" id="${id}" aria-label="${label}" title="${label}">${icon(iconName)}</button>`
}
export const logo = `<img class="logo brand" src="${resolveAsset('whale-logo.png')}" alt="鲸屿壁纸">`
export const template = `<dialog class="wg-shell" aria-label="鲸屿壁纸">
 <video class="wg-window-bg" autoplay muted loop playsinline preload="metadata" aria-hidden="true"><source src="/whale-gallery/background.mp4" type="video/mp4"></video>
 <section class="panel">
  <header class="topbar">
   <div class="identity">${logo}<div class="identity-text"><h1>鲸屿壁纸</h1><span class="identity-kicker">WALLPAPER STUDIO</span></div></div>
   <span class="spacer"></span>
   ${button('close', 'close', '关闭鲸屿壁纸')}
  </header>
  <header class="appbar">
   <div class="appbar-title"><h1>壁纸库</h1><p><b id="wallCount"></b> 张壁纸<span></span><b id="usingCount">1</b> 张正在使用</p></div>
   <div class="appbar-actions">
    <button class="primary" id="create" title="制作壁纸">${icon('pen')}<span class="create-label">制作壁纸</span></button>
    <input id="files" type="file" multiple accept=".png,.jpg,.jpeg,.gif,.webp,.avif,.mp4,.webm" hidden>
    <details class="menu" id="addMenu">
     <summary class="round" title="添加壁纸" aria-label="添加壁纸">${icon('plus')}</summary>
     <div class="menu-panel">
      <button class="menu-item" id="import">${icon('plus')}<span><b>导入本地文件</b><small>选择图片、GIF、MP4 或 WebM，也可以直接拖入</small></span></button>
      <button class="menu-item" id="sync">${icon('shuffle')}<span><b>Wallpaper Engine 同步</b><small>读取本机 Steam 中已安装的壁纸项目</small></span></button>
     </div>
    </details>
    <details class="menu" id="toolsMenu">
     <summary class="round" title="更多工具" aria-label="更多工具">${icon('style')}</summary>
     <div class="menu-panel">
      <button class="menu-item" id="theme">${icon('style')}<span><b>界面样式</b><small>在预览中点选组件，调整材质、字体与光效</small></span></button>
      <button class="menu-item" id="studio">${icon('pen')}<span><b>制作壁纸</b><small>用渐变、底图、文字和图层创作自己的壁纸</small></span></button>
     </div>
    </details>
   </div>
  </header>

  <div class="workspace">
   <aside class="current-panel" aria-label="当前壁纸与显示设置">
    <div class="current-head"><span class="eyebrow">当前壁纸</span><span class="mode"></span></div>
    <div class="stage">
     <div class="cover"></div><div class="live-cover"></div><div class="stage-shade"></div>
     <div class="wg-stars"></div>
     <span class="stage-tag">${icon('picture')}<span>实时预览</span></span>
     <span class="stage-res" id="stageRes"></span>
    </div>
    <div class="current-meta">
     <div class="current-meta-copy"><h2></h2><div class="description"></div></div>
     <button class="now-fav" id="favCurrent" type="button" aria-label="收藏当前壁纸" aria-pressed="false">${icon('heart')}</button>
    </div>
    <div class="preset-bar" hidden>
     <span class="preset-summary"></span><span class="spacer"></span>
     <button class="preset-action" id="presetInstall" type="button"></button>
     <button class="preset-action" id="presetRemove" type="button">卸载</button>
    </div>
    <div class="actions">
     <button class="action" id="prev" title="上一张">${icon('left')}<span>上一张</span></button>
     <button class="action" id="next" title="下一张"><span>下一张</span>${icon('right')}</button>
     <button class="action" id="shuffle" title="随机切换">${icon('shuffle')}<span>随机</span></button>
     <button class="action" id="frame" title="调整画面">${icon('zoom')}<span>构图</span></button>
    </div>
    <div class="settings">
     <div class="display-head"><span class="display-title">${icon('style')}<span>显示设置</span></span><button id="reset" title="恢复可见度和模糊的默认值">恢复默认</button></div>
     <div class="setting-row">
      <label class="toggle"><input type="checkbox" id="enabled"><i></i><span>显示壁纸</span></label>
      <div class="scope"><button id="chatOnly">仅聊天区</button><button id="full">铺满窗口</button></div>
     </div>
     <div class="slider-grid">
      <label class="range"><span>可见度<output></output></span><input id="visibility" type="range" min="10" max="100"></label>
      <label class="range"><span>模糊<output></output></span><input id="blur" type="range" min="0" max="20"></label>
     </div>
     <div class="setting-row rotation-row">
      <label class="rotation" title="按顺序轮播全部壁纸">${icon('clock')}<span>轮播</span>
       <select aria-label="轮播间隔">${intervals.map((n) => `<option value="${String(n)}">${n ? String(n) + ' 分钟' : '关闭'}</option>`).join('')}</select>
      </label>
     </div>
    </div>
    <div class="privacy-note">${icon('lock')}<span>壁纸只保存在这台电脑，不上传云端。</span></div>
   </aside>

   <section class="library" aria-label="壁纸库">
    <div class="library-head">
     <label class="library-search">${icon('search')}<input type="search" id="searchWall" placeholder="搜索壁纸、颜色或风格" aria-label="搜索壁纸、颜色或风格"></label>
     <div class="density">${button('normal', 'picture', '大图浏览')}${button('dense', 'grid', '紧凑浏览')}</div>
    </div>
    <div class="bar" aria-label="壁纸分类">
     <button data-tab="all">全部<small></small></button><button data-tab="saved">收藏<small></small></button><button data-tab="local">本地<small></small></button><button data-tab="collected">收录<small></small></button><button data-tab="works">作品<small></small></button>
    </div>
    <div class="scroll"><div class="grid"></div><div class="empty"></div></div>
   </section>
  </div>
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
 ${item.isVideo ? '<span class="video">' + icon('play') + '</span>' : ''}</button>
 <span class="name"></span><small class="dimensions"></small>
 <button class="favorite round">${icon('heart')}</button>
 ${item.presetId && item.isVideo ? '<button class="install" type="button" hidden></button>' : ''}
 ${item.source ? '' : '<button class="delete round">' + icon('remove') + '</button>'}`
  find(card, 'img', HTMLImageElement).src = item.thumbnail
  find(card, '.name').textContent = item.name
  find(card, '.dimensions').textContent = String(item.width) + ' × ' + String(item.height)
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

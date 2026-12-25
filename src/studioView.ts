import type { Art, Layer } from './canvas'
import { makeLayer } from './canvas'
import { field, range } from './controls'
import { button, icon } from './view'
import { fontPanel } from './studioFonts'

const groups = [
  [
    '文字',
    [
      ['文字', 'text'],
      ['图片', 'picture'],
      ['渐变', 'gradient'],
      ['贴纸', 'sticker'],
    ],
  ],
  [
    '形状',
    [
      ['圆形', 'circle'],
      ['方块', 'square'],
      ['星形', 'star'],
      ['爱心', 'heart'],
    ],
  ],
  [
    '光效',
    [
      ['光晕', 'sun'],
      ['星芒', 'sparkle'],
      ['线条', 'line'],
      ['波浪', 'wave'],
    ],
  ],
] as const
const extras = [
  ['三角形', 'triangle'],
  ['菱形', 'diamond'],
] as const
export function layerIcon(kind: string): string {
  for (const [, tools] of groups) for (const [name, symbol] of tools) if (kind === name) return icon(symbol)
  return icon(extras.find(([name]) => name === kind)?.[1] ?? 'layers')
}
function addButton(name: string): string {
  return `<button class="studio-add-button" data-add="${name}">${layerIcon(name)}${name === '方块' ? '圆角矩形' : name}</button>`
}
export const palettes = [
  ['深海', '#122950', '#3a8db7'],
  ['薄荷', '#006465', '#9ce5c1'],
  ['落日', '#933655', '#ffc588'],
  ['暮色', '#182453', '#a875b7'],
  ['极光', '#244581', '#40ecc2'],
  ['樱花', '#944f77', '#ffbfcb'],
  ['冰川', '#446797', '#bfeaff'],
  ['赛博', '#3a1687', '#f23293'],
] as const
export const filters = [
  ['胶片', 105, 80, 112, -8, 0],
  ['赛博', 110, 148, 124, 16, 0],
  ['冷调', 102, 86, 110, -12, 0],
  ['暖阳', 108, 112, 102, 10, 0],
  ['黑白', 102, 0, 118, 0, 0],
  ['梦幻', 116, 119, 85, 10, 3],
  ['夜景', 94, 118, 122, -20, 1],
  ['清新', 106, 108, 96, 8, 0],
] as const

export const textStyles = [
  {
    name: '标题',
    font: 'SimSun',
    label: '宋体',
    size: 48,
    weight: 6,
    spacing: 8,
    lineHeight: 135,
    ink: '#fff7e4',
    glow: 14,
    stroke: 1,
    italic: false,
  },
  {
    name: '副标题',
    font: 'Microsoft YaHei UI',
    label: '黑体',
    size: 32,
    weight: 4,
    spacing: 4,
    lineHeight: 140,
    ink: '#e5f4ff',
    glow: 0,
    stroke: 0,
    italic: false,
  },
  {
    name: '引用',
    font: 'KaiTi',
    label: '楷体',
    size: 36,
    weight: 4,
    spacing: 2,
    lineHeight: 150,
    ink: '#ffe9d2',
    glow: 0,
    stroke: 0,
    italic: true,
  },
  {
    name: '霓虹',
    font: 'SimHei',
    label: '特粗发光',
    size: 54,
    weight: 9,
    spacing: 5,
    lineHeight: 130,
    ink: '#edfdff',
    glow: 38,
    stroke: 2,
    italic: false,
  },
] as const
export function applyTextStyle(layer: Layer, index: number): void {
  const style = textStyles[index]
  if (!style) return
  const { font, size, weight, spacing, lineHeight, ink, glow, stroke, italic } = style
  Object.assign(layer, {
    font,
    size,
    weight,
    spacing,
    lineHeight,
    ink,
    glow,
    stroke,
    italic,
    fill: 'solid',
    glowColor: index === 3 ? '#49cbff' : '#fff2c2',
  })
}
export function letterTitle(): Layer {
  const layer = makeLayer('文字')
  applyTextStyle(layer, 0)
  return { ...layer, x: 17.5, y: 16, end: '#ffb875' }
}
export const templates = [
  { name: '星海来信', theme: '海报', color: '#ffcf9e', create: () => [letterTitle()] },
  {
    name: '杂志封面',
    theme: '双语',
    color: '#fff6db',
    create: () => [
      { ...makeLayer('文字'), text: 'OCEAN', font: 'Georgia', size: 148, y: 18 },
      { ...makeLayer('文字'), text: '潮汐与远方', size: 30, y: 32, spacing: 22 },
    ],
  },
  {
    name: '极简留白',
    theme: '题签',
    color: '#d8e9f7',
    create: () => [
      { ...makeLayer('线条'), x: 76, y: 77, size: 260 },
      { ...makeLayer('文字'), text: '山海之间', font: 'KaiTi', x: 76, y: 71, size: 52 },
    ],
  },
  {
    name: '霓虹赛博',
    theme: '发光',
    color: '#7ce9ff',
    create: () => [
      { ...makeLayer('光晕'), ink: '#5236fa', size: 700, opacity: 65 },
      {
        ...makeLayer('文字'),
        text: 'MIDNIGHT',
        font: 'Arial',
        italic: true,
        weight: 9,
        glow: 36,
        glowColor: '#53ddff',
      },
    ],
  },
]
export const assets: [string, string, Layer][] = [
  ['星芒贴纸', '贴纸', { ...makeLayer('星芒'), size: 146, ink: '#ffe6aa', glow: 18 }],
  ['爱心气泡', '贴纸', { ...makeLayer('爱心'), ink: '#ffa9c4', fill: 'linear', end: '#f66d86' }],
  ['柔光光晕', '光效', { ...makeLayer('光晕'), size: 520, ink: '#ffd6a1', opacity: 72 }],
  ['冰蓝光带', '光效', { ...makeLayer('线条'), size: 620, ink: '#b1eaff', glow: 30, glowColor: '#60cfff' }],
  ['水波纹理', '纹理', { ...makeLayer('波浪'), size: 480, ink: '#5bbcff', fill: 'linear' }],
  [
    '暮色条纹',
    '纹理',
    { ...makeLayer('渐变'), size: 380, ink: '#474882', end: '#cb90af', fill: 'texture' },
  ],
]

export const materialCategories = ['全部', '二次元', '风景', '城市夜景', '萌宠', '抽象', '纯色渐变'] as const
export interface Material {
  id: string
  name: string
  category: (typeof materialCategories)[number]
  width: number
  height: number
  src?: string
  gradient?: string
}
export const materials: Material[] = [
  { id: 'blue-girl', name: '蓝发少女', category: '二次元', width: 3840, height: 2160, src: resolveAsset('light-anime-sm.webp') },
  { id: 'sea-view', name: '山海风光', category: '风景', width: 3840, height: 2160, src: resolveAsset('sky-pier-sm.webp') },
  { id: 'city-night', name: '城市夜景', category: '城市夜景', width: 4080, height: 2160, src: resolveAsset('city-skyline-sm.webp') },
  { id: 'orange-cat', name: '橘猫', category: '萌宠', width: 3840, height: 2160, src: resolveAsset('kitten-sm.webp') },
  {
    id: 'violet-gradient',
    name: '紫蓝渐变',
    category: '纯色渐变',
    width: 2560,
    height: 1440,
    gradient: 'linear-gradient(135deg, #2c63ec 0%, #486ce6 34%, #9a6cff 68%, #6ec4ff 100%)',
  },
  { id: 'sakura-view', name: '樱花风景', category: '风景', width: 4080, height: 2160, src: resolveAsset('sakura-girl-sm.webp') },
  { id: 'cyber-street', name: '赛博朋克街道', category: '城市夜景', width: 3756, height: 2160, src: resolveAsset('anime-street-sm.webp') },
  { id: 'starry', name: '星空', category: '抽象', width: 4095, height: 2160, src: resolveAsset('lone-tree-night-sm.webp') },
  { id: 'forest', name: '森林', category: '风景', width: 5760, height: 3240, src: resolveAsset('summer-tree-sm.webp') },
  {
    id: 'pink-solid',
    name: '粉色纯色',
    category: '纯色渐变',
    width: 2560,
    height: 1440,
    gradient: 'linear-gradient(135deg, #ffb8c9, #ffc9d8)',
  },
]
export const recentMaterialIds = ['sakura-view', 'cyber-street', 'starry', 'forest', 'pink-solid']

const railGlyphs = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11.2 12 3l9 8.2V20a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/></svg>',
  library: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 4v16"/><path d="m12 13 2 2 3-3"/></svg>',
  templates: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/></svg>',
  ai: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2q1 9 10 10-9 1-10 10Q11 13 2 12q9-1 10-10Z"/><path d="M19 3v4M17 5h4"/></svg>',
  works: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1.5"/><path d="m21 15-5-5-8 8"/></svg>',
}
const deviceTabs = [
  ['desktop', '桌面', 'monitor'],
  ['phone', '手机', 'clock'],
  ['dual', '双屏', 'grid'],
] as const
const densityGlyphs = {
  large: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="1.3"/><rect x="13" y="3" width="8" height="8" rx="1.3"/><rect x="3" y="13" width="8" height="8" rx="1.3"/><rect x="13" y="13" width="8" height="8" rx="1.3"/></svg>',
  compact:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="2" y="2" width="5.5" height="5.5" rx="1"/><rect x="9.2" y="2" width="5.5" height="5.5" rx="1"/><rect x="16.5" y="2" width="5.5" height="5.5" rx="1"/><rect x="2" y="9.2" width="5.5" height="5.5" rx="1"/><rect x="9.2" y="9.2" width="5.5" height="5.5" rx="1"/><rect x="16.5" y="9.2" width="5.5" height="5.5" rx="1"/><rect x="2" y="16.5" width="5.5" height="5.5" rx="1"/><rect x="9.2" y="16.5" width="5.5" height="5.5" rx="1"/><rect x="16.5" y="16.5" width="5.5" height="5.5" rx="1"/></svg>',
}
function railButton(page: string, label: string, active = false): string {
  return `<button type="button" data-studio-page="${page}"${active ? ' aria-current="page"' : ''}>${railGlyphs[page as keyof typeof railGlyphs]}<span>${label}</span></button>`
}
function tabs(key: string, names: string[]): string {
  return `<div class="studio-tabs">${names.map((name, i) => `<button data-${key}="${name}" aria-pressed="${String(!i)}">${name}</button>`).join('')}</div>`
}
const shortcuts = [
  ['拖动图层 / 临时关闭吸附', '拖动 / Alt + 拖动'],
  ['等比缩放图层', '拖动选框四角'],
  ['微调 1 像素 / 10 像素', '方向键 / Shift + 方向键'],
  ['平移视图', '空格 + 拖动 / 中键'],
  ['放大 / 缩小 / 适应', 'Ctrl + 加号 / 减号 / 0'],
  ['撤销 / 重做', 'Ctrl + Z / Ctrl + Shift + Z'],
  ['复制 / 删除图层', 'Ctrl + D / Delete'],
  ['中心辅助线', 'Ctrl + ;'],
  ['导出 PNG', 'Ctrl + E'],
  ['另存并应用', 'Ctrl + S'],
  ['关闭快捷键 / 停止预览', 'Esc'],
] as const
export const studioLayout = `<div class="studio-app" data-page="home">
 <header class="studio-header studio-topbar">
  <div class="studio-brand"><img class="studio-brand-mark" src="${resolveAsset('whale-mark.webp')}" alt=""><div class="studio-brand-copy"><b>鲸屿壁纸</b><small>WHALE ISLE WALLPAPER</small></div></div>
  <div class="studio-head-main">
   <button type="button" id="back" data-page-only="home">${icon('left')}壁纸库</button>
   <div class="studio-title-block"><h1 id="studioHeading">壁纸工作台</h1><span id="studioSubline" class="studio-subline"></span></div>
   <span class="studio-state-dot" data-page-only="home">•</span><span id="studioState" data-page-only="home"></span>
   <label class="studio-name" data-page-only="home">${icon('pen')}<input id="title" type="text" aria-label="作品名称" placeholder="作品名称" maxlength="48"></label>
   <span id="studioPageCount" class="studio-page-count"></span>
  </div>
  <div class="studio-library-tools" data-page-only="library" hidden>
   <label class="studio-library-search">${icon('search')}<input id="librarySearch" type="search" placeholder="搜索壁纸、标签、颜色" aria-label="搜索素材"></label>
   <button type="button" class="primary studio-upload" id="uploadMaterial">${icon('upload')}上传素材</button>
  </div>
  <div class="studio-works-tools studio-top-works-tools" data-page-only="works" hidden>
   <label class="studio-works-search">${icon('search')}<input id="worksSearch" type="search" placeholder="搜索作品名称..." aria-label="搜索作品"></label>
   <label class="studio-sort"><select id="worksSort" aria-label="作品排序"><option value="recent">最近更新</option><option value="name">按名称</option></select></label>
   <div class="studio-density-toggle" role="group" aria-label="作品视图密度"><button type="button" data-work-density="large" aria-pressed="true">${densityGlyphs.large}</button><button type="button" data-work-density="compact" aria-pressed="false">${densityGlyphs.compact}</button></div>
   <button type="button" class="soft studio-batch" id="workBatch">批量管理</button>
   <button type="button" class="primary studio-new-work" id="newWork">新建作品</button>
  </div>
  <div class="studio-actions" data-page-only="home">
   <button class="soft studio-top-action" id="shortcuts" aria-label="快捷键">${icon('keyboard')}<span>快捷键</span><kbd>?</kbd></button>
   <button class="soft studio-top-action" id="aiAssistant" type="button">${icon('sparkle')}<span>AI 助手</span></button>
   <button class="soft studio-top-action" id="previewMotion">${icon('play')}预览动效</button>
   <button class="soft studio-top-action" id="export">${icon('download')}导出 PNG${icon('chevron')}</button>
   <button class="primary studio-save" id="saveArt">另存并应用</button>
  </div>
 </header>
 <div class="studio-main">
  <nav class="studio-rail" id="studioRail" aria-label="工作台导航">
   ${railButton('home', '首页', true)}
   ${railButton('library', '素材库')}
   <button type="button" id="aiGenerate" class="studio-rail-ai">${railGlyphs.ai}<span>AI生成</span></button>
   ${railButton('works', '作品')}
  </nav>
  <button type="button" id="studioRailToggle" class="studio-rail-toggle" aria-controls="studioRail" aria-expanded="true" title="收起侧边栏" aria-label="收起侧边栏"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.4"><path d="m14.5 6-6 6 6 6"/></svg></button>
  <div class="studio-pages">
   <section class="studio-page studio-page-home" data-studio-page-body="home">
    <div class="studio-editor">
     <aside class="studio-tools">
      <div class="studio-tools-tabs">${tabs('shelf', ['元素', '素材', '模板'])}<button type="button" id="shelfAiTab">${icon('sparkle')}AI 生成</button></div>
      <section data-shelf-body="元素">
       <div class="studio-section-heading">添加图层<small>12 种</small></div>
       ${groups.map(([group, tools]) => `<small>${group}</small><div class="studio-add-grid">${tools.map(([name]) => addButton(name)).join('')}</div>`).join('')}
      </section>
      <section data-shelf-body="素材" hidden>
       <input type="search" id="assetSearch" placeholder="搜索素材" aria-label="搜索素材">
       ${tabs('category', ['全部', '贴纸', '光效', '纹理'])}
       <div class="studio-cards">${assets.map(([name, , layer], i) => `<button data-asset="${String(i)}" style="--tint:${layer.ink}">${layerIcon(layer.kind)}${name}</button>`).join('')}</div>
       <div class="studio-add-grid">${extras.map(([name]) => addButton(name)).join('')}</div>
      </section>
      <section data-shelf-body="模板" hidden><div class="studio-section-heading">添加排版<small>保留原图层</small></div>
       <div class="studio-cards">${templates.map(({ name, theme, color }, i) => `<button data-template="${String(i)}" style="--tint:${color}"><b>${name}</b><small>${theme}</small></button>`).join('')}</div>
      </section>
      <div class="stack">
       <div class="studio-section-heading"><span>图层 <span class="studio-count" id="layerCount">0</span></span>
        <div class="layer-actions">${button('up', 'up', '上移')}${button('down', 'down', '下移')}${button('copy', 'copy', '复制')}${button('cut', 'remove', '删除')}</div>
       </div>
       <div id="layers"></div>
      </div>
      <div class="studio-alignment">
       <div class="studio-section-heading">对齐到画布</div>
       <div class="align-grid">${['左对齐', '水平居中', '右对齐', '顶对齐', '垂直居中', '底对齐'].map((label, i) => `<button data-align="${String(i)}" title="${label}" aria-label="${label}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${i % 3 === 1 ? 'M11 2h2v20h-2zM4 6h16v4H4zM7 14h10v4H7z' : 'M3 2h2v20H3zM7 6h14v4H7zM7 14h9v4H7z'}"/></svg></button>`).join('')}</div>
       <label class="studio-check"><input data-key="guides" type="checkbox">中心辅助线</label>
       <label class="studio-check" title="按住 Alt 可临时关闭吸附"><input data-key="snap" type="checkbox">吸附到 5% 网格</label>
      </div>
      <small class="studio-footnote">空格平移 · Alt 临时关闭吸附</small>
     </aside>
     <main class="desk studio-desk">
      <div class="studio-toolbar">
       <label class="studio-size-label">画布<select id="format" aria-label="常用画布尺寸"><option value="1920x1080">1920 × 1080 · 16:9</option><option value="2560x1440">2560 × 1440 · 2K</option><option value="3840x2160">3840 × 2160 · 4K</option><option value="3440x1440">3440 × 1440 · 超宽</option><option value="1440x1440">1440 × 1440 · 方形</option><option value="1080x1920">1080 × 1920 · 手机</option><option value="3840x1080">3840 × 1080 · 双屏</option><option value="custom">自定义</option></select></label>
       <label class="studio-dimension studio-dim-width">宽 <input id="width" type="number" min="500" max="3840" step="1" aria-label="画布宽度"> px</label><span class="studio-size-mark">×</span><label class="studio-dimension">高 <input id="height" type="number" min="500" max="3840" step="1" aria-label="画布高度"> px</label>
       <label class="studio-check studio-lock"><input id="lockRatio" type="checkbox" checked><span>锁定比例</span></label>
       <div class="studio-device-toggle" role="group" aria-label="画布设备">${deviceTabs.map(([device, name, glyph], i) => `<button type="button" data-device="${device}" aria-pressed="${String(!i)}">${icon(glyph)}${name}</button>`).join('')}</div>
      </div>
      <div class="studio-canvas-area"><div class="board"><div class="studio-sheet"><canvas tabindex="0" aria-label="壁纸画布。点击选择图层，拖动调整位置"></canvas><div class="studio-selection" hidden>${[0, 1, 2, 3].map((i) => `<span data-corner="${String(i)}"></span>`).join('')}</div></div></div><div class="studio-canvas-foot"><span id="canvasSummary"></span><span class="spacer"></span><button class="zoom-control" id="zoomOut" aria-label="缩小画布">−</button><output id="zoomValue">100%</output><button class="zoom-control" id="zoomIn" aria-label="放大画布">＋</button><button class="zoom-control" id="zoomFit">适应画布</button></div></div>
      <div class="studio-status"><span id="hint">拖动图片移动 · ↑↓←→ 微调 · Shift 加速</span><button id="hintHelp">? 快捷键</button><button id="undo" class="soft" title="Ctrl + Z">${icon('undo')}撤销</button><button id="redo" class="soft" title="Ctrl + Shift + Z">${icon('redo')}重做</button></div>
     </main>
     <aside class="studio-controls">
      <div class="studio-inspector-head">${icon('style')}<strong>画布属性</strong><span class="spacer"></span><button id="base" title="背景设置" aria-label="背景设置">${icon('layers')}</button></div>
      ${tabs('inspector', ['样式', '元素', '特效', '动效'])}
      <div id="props" class="studio-properties"></div>
     </aside>
     <aside class="studio-side"><div id="sideProps"></div></aside>
    </div>
   </section>
   <section class="studio-page studio-page-library" data-studio-page-body="library" hidden>
    <div class="studio-gallery-page">
     <div class="studio-gallery-tabsrow">
      <div class="studio-category-pills" role="tablist" aria-label="素材分类">${materialCategories.map((name, i) => `<button type="button" data-library-category="${name}" aria-pressed="${String(!i)}">${name}</button>`).join('')}</div>
      <label class="studio-sort"><span>排序</span><select id="librarySort" aria-label="素材排序"><option value="latest">最新</option><option value="name">按名称</option></select></label>
     </div>
     <h2>为你推荐</h2><div class="studio-material-grid" id="libraryRecommended"></div>
     <h2 id="libraryRecentHeading">最近使用</h2><div class="studio-material-grid" id="libraryRecent"></div>
     <p class="studio-gallery-empty" id="libraryEmpty" hidden>没有找到匹配的素材，试试其他分类或关键词。</p>
    </div>
   </section>
   <section class="studio-page studio-page-works" data-studio-page-body="works" hidden>
    <div class="studio-gallery-page">
     <div class="studio-gallery-tabsrow studio-works-tabsrow">
      <div class="studio-work-tabs" role="tablist" aria-label="作品分类">${['全部', '草稿', '已应用', '收藏'].map((name, i) => `<button type="button" data-work-filter="${name}" aria-pressed="${String(!i)}">${name}</button>`).join('')}</div>
     </div>
     <div class="studio-work-grid" id="studioWorkGrid"></div>
     <p class="studio-gallery-empty" id="worksEmpty" hidden>还没有作品，回到首页开始创作吧。</p>
    </div>
   </section>
  </div>
 </div>
 <input hidden id="bitmap" type="file" multiple accept=".png,.webp,.jpg,.jpeg,.avif,.gif">
 <input hidden id="fontFile" type="file" accept=".ttf,.otf,.woff,.woff2">
 <input hidden id="materialUpload" type="file" multiple accept=".png,.webp,.jpg,.jpeg,.avif,.gif">
 <dialog id="studioHelp" aria-label="快捷键"><div class="studio-section-heading">快捷键${button('closeHelp', 'close', '关闭快捷键')}</div>
  ${shortcuts.map(([action, key]) => `<p><span>${action}</span><kbd>${key}</kbd></p>`).join('')}
 </dialog>
 <dialog id="studioConfirm" class="studio-confirm" aria-labelledby="studioConfirmTitle">
  <h3 id="studioConfirmTitle"></h3><p id="studioConfirmText"></p>
  <div><button type="button" id="studioConfirmCancel">取消</button><button type="button" id="studioConfirmOk">继续</button></div>
 </dialog>
</div>`
const fieldPair = (a: string, b: string): string => `<div class="pair">${a}${b}</div>`
function number(key: string, label: string, min: number, max: number, unit = 'px'): string {
  return `<label>${label}<span class="studio-input"><input type="number" aria-label="${label}" required min="${String(min)}" max="${String(max)}" data-key="${key}">${unit}</span></label>`
}
function check(key: string, label: string): string {
  return `<label class="studio-check"><input type="checkbox" data-key="${key}">${label}</label>`
}
export const basePanel = `<h3>背景与颜色</h3>
 <div class="studio-options"><button class="soft" id="photo">更换底图</button><button class="soft" id="gradient">纯渐变</button></div>
 <div class="studio-presets" aria-label="渐变预设">${palettes.map(([name, from, to]) => `<button style="--palette:${from},${to}" data-palette="${name}">${name}</button>`).join('')}</div>
 <label class="field">渐变方式<select data-key="fill"><option value="linear">线性渐变</option><option value="radial">径向渐变</option><option value="solid">纯色</option></select></label>
 ${fieldPair(field('top', '起色'), field('bottom', '终色'))}${range('angle', '角度', 0, 360, '°')}
 ${check('transparent', '透明底色')}
 <section class="photoOpts"><div class="studio-section-heading">底图调整<button id="centerPhoto">重置构图</button></div>
 ${check('keepCover', '保持铺满')}<div class="studio-ranges">
 ${range('alpha', '不透明度', 0, 100, '%')}${range('zoom', '缩放', 50, 400, '%')}
 ${range('panX', '水平位移', -100, 100, '%')}${range('panY', '垂直位移', -100, 100, '%')}
 ${range('exposure', '亮度', 10, 200, '%')}${range('saturation', '饱和度', 0, 200, '%')}${range('contrast', '对比度', 0, 200, '%')}${range('hue', '色相', -180, 180, '°')}</div>${range('blur', '柔焦', 0, 60, 'px')}
 </section>`

export const effectsPanel = `<div class="photoOpts"><h3>底图滤镜</h3><div class="studio-options">
 ${filters.map(([name], i) => `<button data-filter="${String(i)}">${name}</button>`).join('')}</div></div>
 <h3>星光效果</h3>${field('glow', '星光颜色')}${range('particles', '数量', 0, 500)}${range('starSize', '大小', 20, 300, '%')}${range('seed', '分布', 1, 100)}`
export const motionPanel = `<h3>动效预览</h3><div class="studio-options">${['漂浮', '呼吸', '摇曳', '推进', '闪烁'].map((name) => `<button data-motion="${name}">${name}</button>`).join('')}</div>
 ${range('duration', '周期', 1, 20, '秒')}${range('amplitude', '幅度', 1, 100, '%')}
 <small>漂浮、呼吸和摇曳作用于可见图层，推进作用于底图，闪烁作用于星光。动效仅供预览，导出和应用为静态 PNG。</small>`

const textPanel = `<div class="studio-current">${icon('text')}<label><textarea aria-label="文字内容" data-key="text" placeholder="输入文字，回车换行" maxlength="500" rows="1"></textarea><small>文字图层 · 点击编辑</small></label></div>
 ${fontPanel}
 <div class="studio-section-heading">文字样式<small>选择字体风格</small></div>
 <div class="studio-styles">${textStyles.map((s, i) => `<button data-style="${String(i)}"><b style="font-family:'${s.font}';font-weight:${String(s.weight * 100)};font-style:${s.italic ? 'italic' : 'normal'}">星海来信</b><small>${s.name} · ${s.label} ${String(s.size)}</small></button>`).join('')}</div>
 <h3>字体样式</h3>
 <div class="studio-type">
   <div class="studio-tabs">${['细', '常规', '半粗', '特粗'].map((label, i) => `<button data-weight="${String([3, 4, 6, 9][i])}">${label}</button>`).join('')}</div>
   ${(
     [
       ['italic', '斜体', 'I'],
       ['underline', '下划线', 'U'],
       ['strike', '删除线', 'S'],
       ['uppercase', '大写', 'TT'],
     ] as const
   )
     .map(
       ([key, name, mark]) =>
         `<label title="${name}"><input type="checkbox" data-key="${key}" aria-label="${name}"><b>${mark}</b></label>`,
     )
     .join('')}
 </div>
 <div class="studio-values">${number('size', '字号', 8, 400)}${number('lineHeight', '行高', 70, 300, '%')}${number('spacing', '字间距', -10, 100)}
 <label>文字颜色<span class="studio-input"><input type="color" data-key="ink"><output id="inkHex"></output></span></label></div>
 <h3>填充与文字效果</h3>
 <div class="studio-tabs"><button data-fill="solid">纯色</button><button data-fill="linear">渐变</button><button data-fill="texture">纹理</button></div>
 ${fieldPair(field('end', '渐变终色'), field('glowColor', '发光颜色'))}
 <div class="studio-toggles"><label class="studio-check"><input type="checkbox" data-switch="glow">发光</label><label class="studio-check"><input type="checkbox" data-switch="stroke">描边</label>${check('shadow', '阴影')}${check('backdrop', '背景条')}</div>
 ${range('gradientAngle', '渐变角度', 0, 360, '°')}
 ${range('weight', '字重', 1, 9, '00')}
 <label class="field">文字对齐<select data-key="align"><option value="left">左对齐</option><option value="center">居中</option><option value="right">右对齐</option></select></label>`

export function layerPanel(layer: Layer): string {
  const isText = layer.kind === '文字'
  const isImage = layer.kind === '图片'
  const isShape = !isImage && !isText && layer.kind !== '光晕'
  const fill = `<label class="field">填充<select data-key="fill"><option value="solid">纯色</option><option value="linear">线性渐变</option><option value="radial">径向渐变</option><option value="texture">条纹纹理</option></select></label>
    <div class="pair">${field('ink', '起色')}${field('end', '终色')}</div>${range('gradientAngle', '渐变角度', 0, 360, '°')}`
  return `${isText ? textPanel : isShape ? fill : isImage ? '' : field('ink', '光晕颜色')}
    ${layer.kind === '星形' ? range('points', '角数', 3, 12) : ''}
    ${layer.kind === '方块' || layer.kind === '渐变' ? range('corner', '圆角', 0, 50, '%') : ''}
    ${isText ? '' : range('size', isImage ? '图片宽度' : '尺寸', 8, 4000, 'px')}
    ${isText ? '' : range('stretch', '纵向拉伸', 10, 300, '%')}
    ${isImage ? `<div class="pair">${field('flipX', '水平翻转', 'checkbox')}${field('flipY', '垂直翻转', 'checkbox')}</div>` : ''}
    <h3>位置与旋转</h3>
    ${range('x', '横坐标', 0, 100, '%')}${range('y', '纵坐标', 0, 100, '%')}${range('angle', '旋转', -180, 180, '°')}
    <h3>外观</h3>
    <label class="field">混合模式<select data-key="blend"><option value="source-over">正常</option><option value="multiply">正片叠底</option><option value="screen">滤色</option><option value="overlay">叠加</option><option value="soft-light">柔光</option><option value="difference">差值</option></select></label>
    ${range('opacity', '不透明度', 0, 100, '%')}${isText ? '' : field('glowColor', '发光颜色')}${range('glow', '发光强度', 0, 100, 'px')}
    ${isImage ? '' : field('edge', '描边颜色') + range('stroke', '描边宽度', 0, 24, 'px')}`
}

export function sidePanel(layer: Layer | undefined, art: Art): string {
  const text = layer?.kind === '文字' ? layer : undefined
  const weightLabel = !text
    ? '—'
    : text.weight <= 3
      ? '细体'
      : text.weight <= 4
        ? '常规'
        : text.weight <= 6
          ? '半粗'
          : '粗体'
  const thumb = resolveAsset('light-anime-sm.webp')
  const motions: [string, string][] = [
    ['静态', '静态'],
    ['粒子漂浮', '漂浮'],
    ['视差纵深', '推进'],
    ['鼠标跟随', '摇曳'],
    ['轮播切换', '闪烁'],
  ]
  const activeMotion = motions.find(([, value]) => value === art.motion)?.[0] ?? '静态'
  return `<div class="studio-side-section">
   <div class="studio-side-head"><strong>元素</strong><span class="studio-side-chevron">${icon('chevron')}</span></div>
   <div class="studio-side-card">
    <div class="studio-side-fontrow"><span class="studio-side-fontmark">T</span><span class="studio-side-fontinfo"><b>${text ? text.font : layer?.kind ?? '画布'}</b><small>${text ? '文字图层 · 当前选中' : '选择一个文字图层以调整排版'}</small></span><span class="studio-side-weight">${weightLabel}</span></div>
    ${text ? `<div class="studio-side-fields">
      <label>字号<input type="number" min="8" max="400" data-side="size" value="${String(Math.round(text.size))}"></label>
      <label>字重<input type="number" min="1" max="9" data-side="weight" value="${String(text.weight)}"></label>
      <label>行距<input type="number" min="0.7" max="3" step="0.1" data-side="lineHeight" value="${(text.lineHeight / 100).toFixed(1)}"></label>
     </div>
     <div class="studio-side-colors"><label>文字颜色<input type="color" data-side="ink" value="${text.ink}"></label><label>描边颜色<input type="color" data-side="edge" value="${text.edge}"></label></div>
     <label class="studio-side-range"><span>阴影强度</span><input type="range" min="0" max="100" step="1" data-side="shadow" value="${text.shadow ? '100' : '0'}"><output>${text.shadow ? '100' : '0'}</output></label>` : ''}
   </div>
  </div>
  <div class="studio-side-section">
   <div class="studio-side-head"><strong>滤镜预设</strong></div>
   <div class="studio-filter-presets">${filters.map(([name, ...v], i) => `<button type="button" data-filter="${String(i)}" title="${name}"><span class="studio-filter-thumb" style="background-image:url('${thumb}');filter:brightness(${String(v[0])}%) saturate(${String(v[1])}%) contrast(${String(v[2])}%) hue-rotate(${String(v[3])}deg) blur(${String(v[4])}px)"></span><small>${name}</small></button>`).join('')}</div>
  </div>
  <div class="studio-side-section studio-side-tones">
   ${sideRange('颗粒', 'grain', 0, 100, 1, art.grain, '%')}
   ${sideRange('漏光', 'leak', 0, 100, 1, art.leak, '%')}
   ${sideRange('色散', 'aberration', 0, 100, 1, art.aberration, '%')}
   ${sideRange('光晕', 'halo', 0, 100, 1, art.halo, '%')}
  </div>
  <div class="studio-side-section">
   <div class="studio-side-head"><strong>动效</strong></div>
   <div class="studio-side-motions">${motions.map(([label, value]) => `<button type="button" data-side-motion="${value}" aria-pressed="${String(label === activeMotion)}">${label}</button>`).join('')}</div>
   ${sideRange('粒子数量', 'particles', 0, 100, 1, Math.round(art.particles / 5), '')}
   ${sideRange('速度', 'duration', 1, 10, 1, Math.round(art.duration), '')}
   ${sideRange('跟随强度', 'amplitude', 0, 1, 0.05, art.amplitude / 100, '')}
   <button type="button" class="studio-side-preview" id="sidePreviewMotion">${icon('play')}预览动效</button>
  </div>`
}
function sideRange(label: string, key: string, min: number, max: number, step: number, value: number, unit: string): string {
  const shown = step < 1 ? value.toFixed(2) : String(Math.round(value))
  return `<label class="studio-side-range"><span>${label}</span><input type="range" min="${String(min)}" max="${String(max)}" step="${String(step)}" data-side-art="${key}" value="${String(value)}"><output>${shown}${unit}</output></label>`
}

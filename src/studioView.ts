import type { Layer } from './canvas'
import { makeLayer } from './canvas'
import { field, range } from './controls'
import { button, icon } from './view'
import { fontPanel } from './studioFonts'

const groups = [
  [
    '基础',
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
  ['原图', 100, 100, 100, 0, 0],
  ['胶片', 105, 80, 112, -8, 0],
  ['黑白', 102, 0, 118, 0, 0],
  ['复古', 96, 68, 94, -20, 0],
  ['梦幻', 116, 119, 85, 10, 3],
  ['霓虹', 110, 175, 130, 18, 0],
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
export const studioLayout = `<header class="studio-header">
  <div class="studio-identity"><span class="studio-grip" aria-hidden="true"></span>
    <button id="back">${icon('left')}壁纸库</button><h1>壁纸工作台</h1><span id="studioState"></span></div>
  <label class="studio-name">${icon('pen')}<input id="title" type="text" aria-label="作品名称" placeholder="作品名称" maxlength="48"></label>
  <div class="studio-actions"><button class="soft" id="shortcuts" aria-label="快捷键">${icon('keyboard')}<span>快捷键</span><kbd>?</kbd></button>
    <button class="soft" id="previewMotion">${icon('play')}预览动效</button>
    <button class="soft" id="export">${icon('download')}导出 PNG</button><button class="primary" id="saveArt">另存并应用</button></div>
</header>
<div class="studio-layout">
 <aside class="studio-tools">
  ${tabs('shelf', ['元素', '素材', '模板'])}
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
 <div class="studio-toolbar"><label class="studio-size-label">画布<select id="format" aria-label="常用画布尺寸"><option value="1920x1080">1920 × 1080 · 16:9</option><option value="2560x1440">2560 × 1440 · 2K</option><option value="3840x2160">3840 × 2160 · 4K</option><option value="3440x1440">3440 × 1440 · 超宽</option><option value="1440x1440">1440 × 1440 · 方形</option><option value="1080x1920">1080 × 1920 · 手机</option><option value="custom">自定义</option></select></label><label class="studio-dimension">宽 <input id="width" type="number" min="500" max="3840" step="1" aria-label="画布宽度"> px</label><span class="studio-size-mark">×</span><label class="studio-dimension">高 <input id="height" type="number" min="500" max="3840" step="1" aria-label="画布高度"> px</label><label class="studio-check studio-lock"><input id="lockRatio" type="checkbox" checked><span>锁定比例</span></label></div>
 <div class="studio-canvas-area"><div class="board"><div class="studio-sheet"><canvas tabindex="0" aria-label="壁纸画布。点击选择图层，拖动调整位置"></canvas><div class="studio-selection" hidden>${[0, 1, 2, 3].map((i) => `<span data-corner="${String(i)}"></span>`).join('')}</div></div></div><div class="studio-canvas-foot"><span id="canvasSummary"></span><span class="spacer"></span><button class="zoom-control" id="zoomOut" aria-label="缩小画布">−</button><output id="zoomValue">100%</output><button class="zoom-control" id="zoomIn" aria-label="放大画布">＋</button><button class="zoom-control" id="zoomFit">适应画布</button></div></div>
 <div class="studio-status"><span id="hint">拖动图片移动 · ↑↓←→ 微调 · Shift 加速</span><button id="hintHelp">? 快捷键</button><button id="undo" class="soft" title="Ctrl + Z">${icon('undo')}撤销</button><button id="redo" class="soft" title="Ctrl + Shift + Z">${icon('redo')}重做</button></div>
 </main>
 <aside class="studio-controls">
 <div class="studio-inspector-head">${icon('style')}<strong>画布属性</strong><span class="spacer"></span><button id="base" title="背景设置" aria-label="背景设置">${icon('layers')}</button></div>
 ${tabs('inspector', ['样式', '元素', '特效', '动效'])}
 <div id="props" class="studio-properties"></div>
 </aside>
</div>
<input hidden id="bitmap" type="file" multiple accept=".png,.webp,.jpg,.jpeg,.avif,.gif">
<input hidden id="fontFile" type="file" accept=".ttf,.otf,.woff,.woff2">
<dialog id="studioHelp" aria-label="快捷键"><div class="studio-section-heading">快捷键${button('closeHelp', 'close', '关闭快捷键')}</div>
 ${shortcuts.map(([action, key]) => `<p><span>${action}</span><kbd>${key}</kbd></p>`).join('')}
</dialog>`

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

import type { Layer } from './canvas'
import { fontName } from './theme/fonts'
import { find, icon } from './view'

const fonts = [
  ['SimSun', '宋体', '中文 · 衬线'],
  ['SimHei', '黑体', '中文 · 标题'],
  ['Microsoft YaHei UI', '微软雅黑', '中文 · 无衬线'],
  ['KaiTi', '楷体', '中文 · 手写'],
  ['FangSong', '仿宋', '中文 · 正文'],
  ['DengXian', '等线', '中文 · 轻盈'],
  ['YouYuan', '幼圆', '中文 · 圆体'],
  ['LiSu', '隶书', '中文 · 书法'],
  ['STXingkai', '华文行楷', '中文 · 手写'],
  ['STXinwei', '华文新魏', '中文 · 书法'],
  ['STKaiti', '华文楷体', '中文 · 手写'],
  ['STXihei', '华文细黑', '中文 · 纤细'],
  ['Source Han Serif SC', '思源宋体', '中文 · 衬线'],
  ['Source Han Sans SC', '思源黑体', '中文 · 现代'],
  ['LXGW WenKai', '霞鹜文楷', '中文 · 手写'],
  ['PingFang SC', '苹方', '中文 · 简洁'],
  ['Georgia', 'Georgia', '英文 · 衬线'],
  ['Times New Roman', 'Times New Roman', '英文 · 经典'],
  ['Arial', 'Arial', '英文 · 简洁'],
  ['Segoe UI', 'Segoe UI', '英文 · 无衬线'],
  ['Consolas', 'Consolas', '英文 · 等宽'],
  ['Impact', 'Impact', '英文 · 标题'],
  ['Comic Sans MS', 'Comic Sans MS', '英文 · 手写'],
  ['Segoe Print', 'Segoe Print', '英文 · 手写'],
  ['Segoe Script', 'Segoe Script', '英文 · 手写'],
] as const

export const fontPanel = `<div class="studio-section-heading">字体<button id="importFont">导入字体</button></div>
<div class="studio-font">
  <button id="fontPicker" aria-expanded="false"><b></b><span><strong></strong><small></small></span>${icon('chevron')}</button>
  <div class="studio-font-menu" hidden>
    <input type="text" data-key="font" aria-label="自定义字体名" maxlength="80" placeholder="输入已安装的字体名">
    <input type="search" id="fontSearch" placeholder="搜索字体或风格" aria-label="搜索字体">
    <div class="studio-tabs">${['全部', '中文', '英文', '手写'].map((name, i) => `<button data-language="${name}" aria-pressed="${String(!i)}">${name}</button>`).join('')}</div>
    <div class="studio-font-list"></div>
    <small>未安装的字体将使用系统回退字体</small>
  </div>
</div>`

export class StudioFonts {
  private readonly files = new Map<string, Blob>()
  private readonly faces = new Set<FontFace>()
  private readonly root: HTMLElement
  private readonly signal: AbortSignal

  constructor(root: HTMLElement, signal: AbortSignal) {
    this.root = root
    this.signal = signal
    signal.addEventListener(
      'abort',
      () => {
        for (const face of this.faces) {
          document.fonts.delete(face)
          root.ownerDocument.fonts.delete(face)
        }
      },
      { once: true },
    )
    root.addEventListener(
      'pointerdown',
      (event) => {
        const panel = root.querySelector('.studio-font')
        if (panel && !event.composedPath().includes(panel)) this.close()
      },
      { signal },
    )
  }

  async load(name: string, file: Blob): Promise<string> {
    if (file.size > 20 * 1024 * 1024) throw new Error('字体过大')
    const base =
      name
        .replace(/[^\p{L}\p{M}0-9 _-]/gu, '')
        .trim()
        .slice(0, 72) || '本地字体'
    let family = base
    for (let i = 2; this.files.has(family) || fonts.some(([key]) => key === family); i++)
      family = base + ' ' + String(i)
    const face = await new FontFace('"' + family + '"', await file.arrayBuffer()).load()
    this.signal.throwIfAborted()
    this.files.set(family, file)
    this.faces.add(face)
    document.fonts.add(face)
    this.root.ownerDocument.fonts.add(face)
    return family
  }

  used(layers: Layer[]): Map<string, Blob> {
    const names = new Set(layers.filter((layer) => layer.kind === '文字').map((layer) => layer.font))
    return new Map([...this.files].filter(([family]) => names.has(family)))
  }

  close(): boolean {
    const menu = this.root.querySelector<HTMLElement>('.studio-font-menu')
    if (!menu || menu.hidden) return false
    menu.hidden = true
    find(this.root, '#fontPicker').setAttribute('aria-expanded', 'false')
    return true
  }

  update(layer: Layer): void {
    const picker = find(this.root, '#fontPicker')
    const preview = find(picker, 'b')
    preview.textContent = layer.text.split('\n')[0] || '星海来信'
    preview.style.fontFamily = fontName(layer.font)
    const info = fonts.find(([key]) => key === layer.font)
    find(picker, 'strong').textContent = info?.[1] ?? (layer.font || '系统字体')
    find(picker, 'small').textContent =
      info?.[2] ?? (this.files.has(layer.font) ? '本地导入' : '自定义字体')
  }

  bind(layer: Layer, apply: (value: string) => void): void {
    this.update(layer)
    const picker = find(this.root, '#fontPicker')
    const menu = find(this.root, '.studio-font-menu')
    const list = find(menu, '.studio-font-list')
    const search = find(menu, '#fontSearch', HTMLInputElement)
    let category = '全部'
    const render = (): void => {
      list.replaceChildren()
      const choices: readonly (readonly [string, string, string])[] = [
        ...Array.from(this.files.keys(), (name): [string, string, string] => [name, name, '本地导入']),
        ...fonts,
      ]
      for (const [key, name, style] of choices) {
        if (category !== '全部' && !style.includes(category)) continue
        if (!(key + name + style).toLowerCase().includes(search.value.trim().toLowerCase())) continue
        const row = document.createElement('button')
        row.innerHTML = '<b>星海来信 Aa</b><span></span>'
        find(row, 'b').style.fontFamily = fontName(key)
        find(row, 'span').textContent = name
        row.setAttribute('aria-pressed', String(key === layer.font))
        row.onclick = () => {
          apply(key)
        }
        list.append(row)
      }
      if (!list.childElementCount) list.textContent = '没有匹配字体，可直接输入字体名'
    }
    picker.onclick = () => {
      if (this.close()) return
      menu.hidden = false
      picker.setAttribute('aria-expanded', 'true')
      render()
      search.focus()
    }
    search.oninput = render
    const categories = menu.querySelectorAll<HTMLButtonElement>('[data-language]')
    for (const choice of categories)
      choice.onclick = () => {
        category = choice.dataset.language ?? '全部'
        for (const item of categories) item.setAttribute('aria-pressed', String(item === choice))
        render()
      }
    find(menu, '[data-key=font]').onkeydown = (event) => {
      if (event.key === 'Enter') {
        event.preventDefault()
        this.close()
        picker.focus()
      }
    }
  }
}

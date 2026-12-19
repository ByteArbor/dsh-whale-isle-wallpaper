import { surface, typography } from './skin'
import type { Skin } from './skin'

export interface SampleOptions {
  key: string
  label: string
  selector: string | undefined
  index: number | undefined
  isCustom: boolean
  fallbackKey: string | undefined
  skin: Skin | undefined
  appearance: () => string
  live: boolean
  changed: string | undefined
}
export type SampleMode = 'live' | 'fallback'
interface Crop {
  x: number
  y: number
  width: number
  height: number
  viewportWidth: number
  viewportHeight: number
}
type SheetPiece = { kind: 'style'; text: string } | { kind: 'link'; href: string }

function quote(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}
function icon(paths: string): string {
  return '<span class="pv-icon"><svg viewBox="0 0 16 16" aria-hidden="true">' + paths + '</span>'
}
const plus = icon('<path d="M8 3v10M3 8h10"/>')
const chevron = icon('<path d="m4 6 4 4 4-4"/>')
const arrowUp = icon('<path d="M8 13V3M4 7l4-4 4 4"/>')
const shield = icon('<path d="M8 2 13 4v3.5c0 3-2.2 5.2-5 6.5-2.8-1.3-5-3.5-5-6.5V4z"/>')
const plug = icon('<path d="M6 3v4M10 3v4M4.5 7h7v2a3.5 3.5 0 0 1-7 0zM8 12.5V15"/>')
const grid = icon(
  '<rect x="2.5" y="2.5" width="4.5" height="4.5" rx="1"/><rect x="9" y="2.5" width="4.5" height="4.5" rx="1"/><rect x="2.5" y="9" width="4.5" height="4.5" rx="1"/><rect x="9" y="9" width="4.5" height="4.5" rx="1"/>',
)
const clock = icon('<circle cx="8" cy="8" r="5.5"/><path d="M8 5v3.2l2 1.3"/>')
const more = icon(
  '<circle cx="3" cy="8" r=".9" fill="currentColor"/><circle cx="8" cy="8" r=".9" fill="currentColor"/><circle cx="13" cy="8" r=".9" fill="currentColor"/>',
)
const folder = icon('<path d="M2.5 4.5h4l1.2 1.6h5.8v6.4h-11z"/>')
const chat = icon('<path d="M3 4.2h10v6.6H7.4L4.6 13v-2.2H3z"/>')
const copy = icon('<rect x="5" y="5" width="8" height="8" rx="1.5"/><path d="M3 11V3h8"/>')
const check = icon('<path d="m3 8 3.2 3.2L13 4.5"/>')

const templates: Record<string, string> = {
  对话输入框: `<div class="pv-composer" data-skin>
 <div class="pv-composer-input"><span class="pv-placeholder">给 DeepSeek 发送消息</span><i class="pv-caret"></i></div>
 <div class="pv-composer-row">${plus}<span class="pv-chip">${shield}完全访问${chevron}</span><span class="pv-chip">设计台 · DeepSeek-V4.1-Flash</span><span class="pv-send">${arrowUp}</span></div>
</div>`,
  顶部操作栏: `<div class="pv-titlebar" data-skin><span class="pv-menu-label">应用</span><span class="pv-menu-label">编辑</span><span class="pv-menu-spacer"></span><span class="pv-win">−</span><span class="pv-win">□</span><span class="pv-win">×</span></div>`,
  左侧边栏: `<div class="pv-side" data-skin>
 <div class="pv-brand"><i class="pv-brandmark"></i><b>deepseek</b><em>HARNESS</em></div>
 <div class="pv-newchat">${plus}新会话</div>
 <div class="pv-navrow">${plug}插件</div>
 <div class="pv-navrow">${grid}插件市场</div>
 <div class="pv-navrow">${clock}自动化任务</div>
 <div class="pv-sidelabel">工作区</div>
 <div class="pv-navrow">${folder}dsh-whale-gallery-source</div>
 <div class="pv-navrow pv-on">${chat}修复组件点选后内容显示与样式…</div>
</div>`,
  首页标题: `<div class="pv-hero"><span class="pv-hero-title" data-skin>探索未至之境</span><span class="pv-hero-sub">与 DeepSeek 开始对话</span></div>`,
  聊天背景: `<div class="pv-chatbg" data-skin>
 <div class="pv-chatbg-title">聊天背景</div>
 <div class="pv-chatbg-bubble pv-chatbg-me">这是一段用户消息</div>
 <div class="pv-chatbg-bubble">这是助手回复区域的内容</div>
 <div class="pv-chatbg-input">给 DeepSeek 发送消息</div>
</div>`,
  用户气泡: `<div class="pv-turn pv-turn-user"><div class="pv-bubble" data-skin>帮我把这份周报整理成三条重点</div></div>`,
  助手回复: `<div class="pv-md" data-skin><p>当然可以，我先按「进展、风险、下一步」来梳理：</p><ul><li>本周完成：样式编辑器与组件实景预览。</li><li>风险：需要留意高对比度材质下的可读性。</li></ul><p>需要的话，我可以再压缩成三条要点。</p></div>`,
  侧栏按钮: `<div class="pv-side pv-side-buttons">
 <div class="pv-newchat" data-skin>${plus}新会话</div>
 <div class="pv-navrow pv-button" data-skin>${plug}插件</div>
 <div class="pv-navrow pv-button" data-skin>${grid}插件市场</div>
 <div class="pv-navrow pv-button" data-skin>${clock}自动化任务</div>
 <div class="pv-navrow pv-button" data-skin>${more}更多</div>
</div>`,
  输入区按钮: `<div class="pv-composer pv-toolbar-wrap"><div class="pv-composer-row"><span class="pv-circle" data-skin>${plus}</span><span class="pv-chip" data-skin>${shield}完全访问${chevron}</span><span class="pv-chip" data-skin>设计台</span><span class="pv-chip" data-skin>DeepSeek-V4.1-Flash${chevron}</span><span class="pv-send" data-skin>${arrowUp}</span></div></div>`,
  编辑区: `<div class="pv-editor" data-skin><span>帮我写一封项目进展同步邮件，重点说明本周交付与下周计划…</span><i class="pv-caret"></i></div>`,
  代码块: `<div class="pv-code"><div class="pv-code-head"><span>TypeScript</span><span>${copy}复制</span></div><pre data-skin><code>const greeting = (name: string) =&gt; \`你好，\${name}\`\nconsole.log(greeting('DeepSeek'))</code></pre></div>`,
  链接: `<p class="pv-paragraph">需要接口说明时，可以查看 <a class="pv-link" data-skin>DeepSeek 开放平台文档</a>，里面有完整的参数与示例。</p>`,
  菜单: `<div class="pv-menu" data-skin><div class="pv-menu-item"><span>复制</span><kbd>Ctrl C</kbd></div><div class="pv-menu-item"><span>引用到新对话</span></div><div class="pv-menu-item"><span>分享</span><kbd>Ctrl S</kbd></div><i class="pv-menu-line"></i><div class="pv-menu-item pv-danger"><span>删除</span></div></div>`,
  弹窗: `<div class="pv-dialog" data-skin><h4>移除这张壁纸？</h4><p>它只会从本地壁纸库移除，电脑上的源文件会保留。</p><div class="pv-dialog-actions"><span class="pv-btn">取消</span><span class="pv-btn pv-btn-danger">移除</span></div></div>`,
  右侧面板: `<div class="pv-dock" data-skin><div class="pv-dock-tabs"><span class="pv-dock-tab pv-on">文件</span><span class="pv-dock-tab">终端</span></div><div class="pv-dock-body"><div class="pv-tree-row">${chevron}src</div><div class="pv-tree-row pv-indent">gallery.ts</div><div class="pv-tree-row pv-indent">theme.ts</div><div class="pv-tree-row pv-indent">sample.ts</div><div class="pv-tree-row">${chevron}test</div></div></div>`,
  底部面板: `<div class="pv-dock" data-skin><div class="pv-dock-tabs"><span class="pv-dock-tab pv-on">终端</span><span class="pv-dock-tab">问题</span><span class="pv-dock-tab">输出</span></div><div class="pv-dock-body pv-terminal"><div><b>$</b> npm run check</div><div class="pv-ok">${check}tsc --noEmit</div><div class="pv-ok">${check}eslint src test build.mjs</div><div><b>$</b> <i class="pv-caret"></i></div></div></div>`,
  全局按钮: `<div class="pv-btns"><span class="pv-btn pv-btn-primary" data-skin>保存样式</span><span class="pv-btn" data-skin>实景预览</span><span class="pv-btn pv-btn-ghost" data-skin>取消</span></div>`,
  全局字体: `<div class="pv-typo"><div class="pv-typo-title">探索未至之境</div><div class="pv-typo-body">与 DeepSeek 开始对话，让每一个想法都有回应。</div><div class="pv-typo-small">字体预览 · Aa Bb Cc · 0123456789</div></div>`,
}
function customTemplate(label: string, selector: string): string {
  return `<div class="pv-custom"><span class="pv-custom-tag">已从界面选中</span><div class="pv-custom-chip" data-skin>${quote(label)}</div><code>${quote(selector)}</code><small>当前页面未显示该组件，这里展示组件示例。</small></div>`
}
function genericTemplate(label: string): string {
  return `<div class="pv-custom"><span class="pv-custom-tag">组件示例</span><div class="pv-custom-chip" data-skin>${quote(label)}</div></div>`
}
function fallbackMarkup(options: SampleOptions): string {
  if (options.isCustom) {
    const kind = options.fallbackKey ? templates[options.fallbackKey] : undefined
    return kind ?? customTemplate(options.label, options.selector ?? '')
  }
  return templates[options.key] ?? genericTemplate(options.label)
}
function geometryOf(skin: Skin | undefined): string {
  if (!skin) return ''
  // Properties that can move the component inside the cloned page. Paint-only edits (colors,
  // gradients, opacity, blur, shadow) keep the current crop and skip a forced iframe layout.
  return [
    skin.hasSurface ? '1' : '0',
    skin.hasType ? '1' : '0',
    skin.font,
    String(skin.size),
    String(skin.weight),
    skin.italic ? '1' : '0',
    String(skin.spacing),
    String(skin.border),
  ].join('|')
}

/** The preview shown above the material controls: a live snapshot of the real page when possible. */
export class ComponentPreview {
  private readonly observer: ResizeObserver
  private iframe: HTMLIFrameElement | null = null
  private liveDoc: Document | null = null
  private liveTarget: Element | null = null
  private liveAppearance: HTMLStyleElement | null = null
  private live = false
  private identity = ''
  private geometry = ''
  private crop: Crop | null = null
  private viewportWidth = 0
  private viewportHeight = 0
  private readonly drafted = new Map<HTMLElement, Map<string, { value: string; priority: string }>>()
  constructor(private readonly view: HTMLElement) {
    this.observer = new ResizeObserver(() => {
      this.fit()
    })
    this.observer.observe(view)
  }
  dispose(): void {
    this.observer.disconnect()
    this.clearLive()
    this.view.replaceChildren()
  }
  update(options: SampleOptions, draft = false): SampleMode {
    const identity = [
      options.key,
      options.selector ?? '',
      String(options.index ?? ''),
      options.live ? 'live' : 'static',
    ].join('|')
    if (identity !== this.identity) {
      this.identity = identity
      if (options.live && options.selector && this.buildLive(options)) {
        this.geometry = geometryOf(options.skin)
        return 'live'
      }
      this.buildFallback(options)
      return 'fallback'
    }
    if (this.live) {
      if (draft) this.applyDraft(options)
      else {
        this.clearDraft()
        if (this.liveAppearance) this.liveAppearance.textContent = options.appearance()
      }
      const geometry = geometryOf(options.skin)
      if (geometry !== this.geometry) {
        this.geometry = geometry
        this.measure()
      }
      return 'live'
    }
    this.buildFallback(options)
    return 'fallback'
  }
  private clearLive(): void {
    this.clearDraft()
    this.live = false
    this.liveDoc = null
    this.liveTarget = null
    this.liveAppearance = null
    this.iframe = null
    this.crop = null
  }
  private clearDraft(): void {
    for (const [node, properties] of this.drafted) {
      for (const [name, previous] of properties) {
        if (previous.value) node.style.setProperty(name, previous.value, previous.priority)
        else node.style.removeProperty(name)
      }
    }
    this.drafted.clear()
  }
  private applyProps(
    node: HTMLElement,
    properties: readonly string[],
    apply: (style: CSSStyleDeclaration) => void,
  ): void {
    let saved = this.drafted.get(node)
    if (!saved) {
      saved = new Map()
      this.drafted.set(node, saved)
    }
    for (const name of properties)
      if (!saved.has(name))
        saved.set(name, {
          value: node.style.getPropertyValue(name),
          priority: node.style.getPropertyPriority(name),
        })
    apply(node.style)
  }
  private applyDraft(options: SampleOptions): void {
    this.clearDraft()
    const skin = options.skin
    const selector = options.selector
    if (!skin || !selector || !this.liveDoc) return
    let nodes: Element[]
    try {
      nodes = Array.from(this.liveDoc.querySelectorAll(selector))
    } catch {
      return
    }
    if (!nodes.length) return
    const typeFields = ['font', 'ink', 'size', 'weight', 'italic', 'spacing', 'hasType']
    const typeOnly = options.key === '全局字体'
    const change = options.changed
    const isType = typeOnly || (change !== undefined && typeFields.includes(change))
    if (isType) {
      const styleProps = [
        'color',
        'font-family',
        'font-size',
        'font-style',
        'font-weight',
        'letter-spacing',
      ]
      for (const node of nodes) {
        if (!(node instanceof HTMLElement)) continue
        this.applyProps(node, styleProps, (style) => {
          typography(style, skin)
        })
        if (skin.hasType)
          for (const child of node.querySelectorAll<HTMLElement>('*:not(svg,path)'))
            this.applyProps(child, styleProps, (style) => {
              typography(style, skin)
            })
      }
    } else {
      const styleProps = [
        'background-color',
        'background-image',
        'backdrop-filter',
        'border',
        'border-radius',
        'box-shadow',
      ]
      for (const node of nodes)
        if (node instanceof HTMLElement)
          this.applyProps(node, styleProps, (style) => {
            surface(style, skin)
          })
    }
  }
  private pickTarget(
    root: Document | Element,
    selector: string,
    index: number | undefined,
  ): Element | undefined {
    let matches: Element[]
    try {
      matches = Array.from(root.querySelectorAll(selector))
    } catch {
      return undefined
    }
    const shown = (node: Element | undefined): node is Element => {
      if (!node) return false
      const rect = node.getBoundingClientRect()
      return rect.width > 0 && rect.height > 0
    }
    if (index !== undefined && shown(matches[index])) return matches[index]
    return matches.find(shown)
  }
  private sheetText(sheet: CSSStyleSheet): string | undefined {
    let rules: CSSRuleList
    try {
      rules = sheet.cssRules
    } catch {
      return undefined
    }
    const base = sheet.href ?? document.baseURI
    const text: string[] = []
    for (const rule of Array.from(rules)) {
      text.push(
        rule.cssText.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (whole, _q: string, url: string) => {
          if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(url)) return whole
          try {
            return 'url("' + new URL(url, base).href + '")'
          } catch {
            return whole
          }
        }),
      )
    }
    return text.join('\n')
  }
  private isSkipped(node: Element): boolean {
    if (node.matches('script,style,link,noscript,template,iframe')) return true
    if (node.id === 'whale-gallery') return true
    if (node.hasAttribute('data-windows-menu')) return true
    return node instanceof HTMLSpanElement && node.style.cssText.includes('--dsw-specific-sidebar-fill')
  }
  private cloneTree(original: Element, map: Map<Element, Element>): Element {
    const copy = original.cloneNode(false) as Element
    map.set(original, copy)
    for (const child of Array.from(original.childNodes)) {
      if (child instanceof Element) {
        if (this.isSkipped(child)) continue
        copy.append(this.cloneTree(child, map))
      } else if (child.nodeType === Node.TEXT_NODE) {
        copy.append(child.cloneNode(false))
      }
    }
    return copy
  }
  private buildLive(options: SampleOptions): boolean {
    const selector = options.selector
    if (!selector) return false
    const hostTarget = this.pickTarget(document, selector, options.index)
    if (!hostTarget) return false
    this.clearLive()
    this.view.replaceChildren()
    const iframe = document.createElement('iframe')
    iframe.className = 'sample-live'
    iframe.title = '组件实时预览'
    iframe.tabIndex = -1
    iframe.setAttribute('inert', '')
    iframe.setAttribute('aria-hidden', 'true')
    this.view.append(iframe)
    this.iframe = iframe
    const doc = iframe.contentDocument
    if (!doc) {
      this.clearLive()
      return false
    }
    doc.head.replaceChildren()
    doc.body.replaceChildren()
    for (const attr of Array.from(document.documentElement.attributes))
      doc.documentElement.setAttribute(attr.name, attr.value)
    const charset = doc.createElement('meta')
    charset.setAttribute('charset', 'utf-8')
    const base = doc.createElement('base')
    base.href = document.baseURI
    doc.head.append(charset, base)
    const pieces: SheetPiece[] = []
    for (const sheet of Array.from(document.styleSheets)) {
      const owner = sheet.ownerNode
      const element = owner instanceof HTMLElement ? owner : undefined
      if (element?.dataset.wg === 'appearance') continue
      const text = this.sheetText(sheet)
      if (text !== undefined) pieces.push({ kind: 'style', text })
      else if (sheet.href) pieces.push({ kind: 'link', href: sheet.href })
    }
    for (const sheet of Array.from(document.adoptedStyleSheets)) {
      const text = this.sheetText(sheet)
      if (text !== undefined) pieces.push({ kind: 'style', text })
    }
    for (const piece of pieces) {
      if (piece.kind === 'style') {
        const style = doc.createElement('style')
        style.textContent = piece.text
        doc.head.append(style)
      } else {
        const link = doc.createElement('link')
        link.rel = 'stylesheet'
        link.href = piece.href
        link.addEventListener('load', () => {
          if (this.liveDoc === doc) this.measure()
        })
        doc.head.append(link)
      }
    }
    const frozen = doc.createElement('style')
    frozen.textContent =
      '*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;animation-iteration-count:1!important;transition:none!important;caret-color:transparent!important;}' +
      '[data-wg-sample-target]{outline:var(--wg-sample-line,3px) solid #6acaff!important;outline-offset:var(--wg-sample-offset,4px)!important;}'
    doc.head.append(frozen)
    const appearance = doc.createElement('style')
    appearance.dataset.wg = 'appearance'
    appearance.textContent = options.appearance()
    doc.head.append(appearance)
    this.liveAppearance = appearance
    for (const attr of Array.from(document.body.attributes)) {
      if (attr.name === 'style') continue
      doc.body.setAttribute(attr.name, attr.value)
    }
    const bodyStyle = document.body.getAttribute('style')
    if (bodyStyle) doc.body.setAttribute('style', bodyStyle)
    const cloneMap = new Map<Element, Element>()
    for (const child of Array.from(document.body.children)) {
      if (this.isSkipped(child)) continue
      const copy = this.cloneTree(child, cloneMap)
      doc.body.append(copy)
    }
    const ghost = doc.createElement('div')
    ghost.id = 'whale-gallery'
    ghost.hidden = true
    doc.body.append(ghost)
    for (
      let cursor: Element | null = hostTarget;
      cursor && cursor !== document.body;
      cursor = cursor.parentElement
    ) {
      const copy = cloneMap.get(cursor)
      if (!copy) continue
      copy.scrollTop = cursor.scrollTop
      copy.scrollLeft = cursor.scrollLeft
    }
    const target = cloneMap.get(hostTarget)
    if (!target) {
      this.clearLive()
      this.view.replaceChildren()
      return false
    }
    target.setAttribute('data-wg-sample-target', '')
    this.live = true
    this.liveDoc = doc
    this.liveTarget = target
    this.viewportWidth = document.documentElement.clientWidth || window.innerWidth
    this.viewportHeight = document.documentElement.clientHeight || window.innerHeight
    iframe.style.width = String(this.viewportWidth) + 'px'
    iframe.style.height = String(this.viewportHeight) + 'px'
    this.measure()
    void doc.fonts.ready.then(() => {
      if (this.liveDoc === doc) this.measure()
    })
    return true
  }
  private measure(): void {
    const target = this.liveTarget
    if (!target || !this.live) return
    const rect = target.getBoundingClientRect()
    if (rect.width < 1 || rect.height < 1) return
    const vw = this.viewportWidth
    const vh = this.viewportHeight
    const width = Math.min(vw, Math.max(rect.width + 88, 560))
    const height = Math.min(vh, Math.max(rect.height + 72, 320))
    const x = Math.max(0, Math.min(vw - width, rect.left + rect.width / 2 - width / 2))
    const y = Math.max(0, Math.min(vh - height, rect.top + rect.height / 2 - height / 2))
    this.crop = { x, y, width, height, viewportWidth: vw, viewportHeight: vh }
    this.fit()
  }
  private fit(): void {
    const iframe = this.iframe
    const crop = this.crop
    if (!iframe || !crop) return
    const viewWidth = this.view.clientWidth
    const viewHeight = this.view.clientHeight
    if (!viewWidth || !viewHeight) return
    const scale = Math.min(viewWidth / crop.width, viewHeight / crop.height, 1.5)
    const tx = (viewWidth - crop.width * scale) / 2 - crop.x * scale
    const ty = (viewHeight - crop.height * scale) / 2 - crop.y * scale
    iframe.style.width = String(crop.viewportWidth) + 'px'
    iframe.style.height = String(crop.viewportHeight) + 'px'
    iframe.style.transform =
      'translate(' + String(tx) + 'px,' + String(ty) + 'px) scale(' + String(scale) + ')'
    if (this.liveDoc) {
      const root = this.liveDoc.documentElement.style
      root.setProperty('--wg-sample-line', Math.max(1.5, 2.4 / scale).toFixed(2) + 'px')
      root.setProperty('--wg-sample-offset', Math.max(2, 3 / scale).toFixed(2) + 'px')
    }
  }
  private buildFallback(options: SampleOptions): void {
    this.clearLive()
    const root = document.createElement('div')
    root.className = 'sample-fallback'
    root.innerHTML = fallbackMarkup(options)
    this.view.replaceChildren(root)
    const skin = options.skin
    if (!skin) return
    if (options.key === '全局字体' || (options.isCustom && options.fallbackKey === '全局字体')) {
      typography(root.style, skin)
      if (skin.hasType)
        for (const node of root.querySelectorAll<HTMLElement>('*')) typography(node.style, skin)
      return
    }
    for (const node of root.querySelectorAll<HTMLElement>('[data-skin]')) {
      surface(node.style, skin)
      if (options.key === '顶部操作栏') continue
      typography(node.style, skin)
      if (skin.hasType)
        for (const child of node.querySelectorAll<HTMLElement>('*:not(svg,path)'))
          typography(child.style, skin)
    }
  }
}

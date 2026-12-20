import { find } from './view'
import { setStars } from './controls'
import { targets } from './skin'

export interface PreviewTarget {
  key: string
  label: string
  node: Element
}

const omit = [
  'script',
  'style',
  'link',
  'noscript',
  'template',
  'iframe',
  'object',
  'embed',
  'audio',
  '#whale-gallery',
  '#whale-gallery-window-fallback',
  '.wg-retired',
  '.whale-gallery-wall .wg-stars',
  '.whale-gallery-wall > :is(img, video):has(~ :is(img, video))',
  'body > span[style*="--dsw-specific-sidebar-fill"]',
].join(',')

function sheetText(sheet: CSSStyleSheet): string | undefined {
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

function copyStyles(doc: Document): void {
  const base = doc.createElement('base')
  base.href = document.baseURI
  doc.head.append(base)
  for (const sheet of [...document.styleSheets, ...document.adoptedStyleSheets]) {
    if (
      sheet.disabled ||
      (sheet.ownerNode instanceof Element && sheet.ownerNode.matches('[data-wg=appearance]'))
    )
      continue
    const css = sheetText(sheet)
    if (css !== undefined) {
      const style = doc.createElement('style')
      style.media = sheet.media.mediaText
      style.textContent = css
      doc.head.append(style)
    } else if (sheet.href) {
      const link = doc.createElement('link')
      link.rel = 'stylesheet'
      link.href = sheet.href
      link.media = sheet.media.mediaText
      doc.head.append(link)
    }
  }
  const freeze = doc.createElement('style')
  freeze.textContent =
    'html,body{overflow:hidden!important} *:not(.wg-stars *),*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important;-webkit-app-region:no-drag!important}'
  doc.head.append(freeze)
}

function clean(copy: Element): void {
  for (const attr of copy.getAttributeNames()) {
    if (attr.startsWith('on') || attr === 'autofocus' || attr === 'autoplay') copy.removeAttribute(attr)
  }
}

// The source and the preview can be in different windows. Resolve selectors on the original
// element so skipped overlays and scripts never change the meaning of :nth-child().
export class WorkbenchPreview {
  private readonly stage: HTMLElement
  private readonly viewport: HTMLElement
  private readonly frame: HTMLIFrameElement
  private readonly ring: HTMLElement
  private readonly tag: HTMLElement
  private readonly doc: Document
  private readonly appearance: HTMLStyleElement
  private readonly stars: HTMLDivElement
  private readonly copies = new WeakMap<Element, Element>()
  private readonly originals = new WeakMap<Element, Element>()
  private readonly scaleLabel: HTMLOutputElement
  private readonly zoomIn: HTMLButtonElement
  private readonly zoomOut: HTMLButtonElement
  private readonly zoomFit: HTMLButtonElement
  private zoom = 1
  private inspect = false
  private hovered: PreviewTarget | null = null
  private selected: PreviewTarget | null = null
  private key = ''
  private label = ''

  constructor(
    root: HTMLElement,
    signal: AbortSignal,
    resolve: (original: Element) => PreviewTarget | null,
    pick: (target: PreviewTarget) => void,
  ) {
    this.stage = find(root, '.tw-canvas-stage')
    this.viewport = find(root, '.tw-viewport')
    this.ring = find(root, '.tw-ring')
    this.tag = find(this.ring, 'span')
    this.scaleLabel = find(root, '#twZoom', HTMLOutputElement)
    this.zoomIn = find(root, '#twZoomIn', HTMLButtonElement)
    this.zoomOut = find(root, '#twZoomOut', HTMLButtonElement)
    this.zoomFit = find(root, '#twZoomFit', HTMLButtonElement)
    this.frame = find(root, 'iframe', HTMLIFrameElement)
    const doc = this.frame.contentDocument
    if (!doc) throw new Error('无法载入工作台预览')
    this.doc = doc
    this.appearance = doc.createElement('style')
    this.stars = doc.createElement('div')
    this.stars.className = 'wg-stars'

    const locate = (event: MouseEvent): PreviewTarget | null => {
      if (!this.inspect) return null
      const rect = this.frame.getBoundingClientRect()
      const x = ((event.clientX - rect.left) * this.frame.offsetWidth) / rect.width
      const y = ((event.clientY - rect.top) * this.frame.offsetHeight) / rect.height
      const hit = this.doc.elementFromPoint(x, y)
      const original = hit && this.originals.get(hit)
      if (!original) return null
      return resolve(original.closest('svg')?.parentElement ?? original)
    }
    this.viewport.onpointermove = (event) => {
      this.hovered = locate(event)
      this.showRing()
    }
    this.viewport.onpointerleave = () => {
      this.hovered = null
      this.showRing()
    }
    this.viewport.onclick = (event) => {
      const target = locate(event)
      if (!target) return
      this.selected = target
      pick(target)
      this.stage.focus({ preventScroll: true })
      this.showRing()
    }
    this.zoomIn.onclick = () => {
      this.fit(this.zoom + 0.25)
    }
    this.zoomOut.onclick = () => {
      this.fit(this.zoom - 0.25)
    }
    this.zoomFit.onclick = () => {
      this.fit(1)
    }
    const refresh = (): void => {
      this.doc.head.replaceChildren()
      copyStyles(this.doc)
      this.doc.head.append(this.appearance)
      this.snapshot()
    }
    find(root, '#twRefresh').onclick = refresh
    refresh()
    const view = root.ownerDocument.defaultView ?? window
    const refit = (): void => {
      this.fit(this.zoom)
    }
    const resize = new view.ResizeObserver(refit)
    resize.observe(this.stage)
    window.addEventListener('resize', refit, { signal })
    if (view !== window) view.addEventListener('resize', refit, { signal })
    document.addEventListener(
      'scroll',
      ({ target }) => {
        if (!(target instanceof Element)) return
        const copy = this.copies.get(target)
        if (!copy?.isConnected) return
        copy.scrollTop = target.scrollTop
        copy.scrollLeft = target.scrollLeft
        this.showRing()
      },
      { capture: true, passive: true, signal },
    )

    let timer = 0
    const changes = new MutationObserver((records) => {
      if (
        records.every(
          ({ target }) =>
            target instanceof Element &&
            target.closest('.whale-gallery-wall, #whale-gallery-window-fallback, #whale-gallery'),
        )
      )
        return
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        if (!signal.aborted) this.snapshot()
      }, 400)
    })
    changes.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['data-phase', 'data-ds-dark-theme', 'hidden', 'open', 'aria-expanded'],
    })
    signal.addEventListener(
      'abort',
      () => {
        window.clearTimeout(timer)
        changes.disconnect()
        resize.disconnect()
        this.frame.remove()
      },
      { once: true },
    )
  }

  private snapshot(): void {
    const doc = this.doc
    const frameView = doc.defaultView
    const scrolled: [Element, Element][] = []
    const clone = (source: Element): Element => {
      const copy = doc.importNode(source, false)
      clean(copy)
      this.copies.set(source, copy)
      this.originals.set(copy, source)
      if (source instanceof HTMLInputElement && ['password', 'hidden', 'file'].includes(source.type)) {
        copy.removeAttribute('value')
        if ('value' in copy) copy.value = ''
      }
      if (
        source instanceof HTMLCanvasElement &&
        source.width &&
        source.height &&
        frameView &&
        copy instanceof frameView.HTMLCanvasElement
      ) {
        copy.getContext('2d')?.drawImage(source, 0, 0)
      }
      if (source.scrollLeft || source.scrollTop) scrolled.push([source, copy])
      for (const child of source.childNodes) {
        if (child.nodeType === Node.TEXT_NODE) copy.append(doc.createTextNode(child.textContent ?? ''))
        else if (child instanceof Element && !child.matches(omit)) copy.append(clone(child))
      }
      return copy
    }
    for (const [source, copy] of [
      [document.documentElement, doc.documentElement],
      [document.body, doc.body],
    ] as const) {
      for (const attr of copy.getAttributeNames()) copy.removeAttribute(attr)
      for (const attr of source.attributes) copy.setAttribute(attr.name, attr.value)
      clean(copy)
    }
    const contents = doc.createDocumentFragment()
    for (const child of document.body.children) if (!child.matches(omit)) contents.append(clone(child))
    doc.body.replaceChildren(contents)
    const wall = doc.querySelector('.whale-gallery-wall')
    if (wall) wall.append(this.stars)
    for (const video of doc.querySelectorAll<HTMLVideoElement>('.whale-gallery-wall video')) {
      video.muted = true
      video.loop = true
      void video.play().catch(() => undefined)
    }
    this.hovered = null
    this.fit(this.zoom)
    for (const [source, copy] of scrolled) {
      copy.scrollTop = source.scrollTop
      copy.scrollLeft = source.scrollLeft
    }
    this.highlight(this.key, this.label)
  }

  private fit(zoom: number): void {
    const width = document.documentElement.clientWidth || window.innerWidth
    const height = document.documentElement.clientHeight || window.innerHeight
    if (!width || !height || !this.stage.clientWidth || !this.stage.clientHeight) return
    this.zoom = Math.min(3, Math.max(1, zoom))
    this.frame.style.width = String(width) + 'px'
    this.frame.style.height = String(height) + 'px'
    const scale =
      Math.min((this.stage.offsetWidth - 26) / width, (this.stage.offsetHeight - 26) / height) * this.zoom
    this.frame.style.transform = 'scale(' + String(scale) + ')'
    this.viewport.style.width = String(width * scale) + 'px'
    this.viewport.style.height = String(height * scale) + 'px'
    this.zoomIn.disabled = this.zoom >= 3
    this.zoomOut.disabled = this.zoom <= 1
    this.scaleLabel.value = String(Math.round(this.zoom * 100)) + '%'
    this.showRing()
  }

  enable(on: boolean): void {
    this.inspect = on
    this.hovered = null
    this.stage.classList.toggle('is-picking', on)
    this.showRing()
  }

  update(css: string, light: { count: number; color: string; speed: number; kind: string }): void {
    if (this.appearance.textContent !== css) this.appearance.textContent = css
    setStars(this.stars, light.count, light.color, light.speed, light.kind)
    this.showRing()
  }

  highlight(key: string, label: string): void {
    this.key = key
    this.label = label
    if (this.selected?.key !== key || !this.selected.node.isConnected) {
      this.selected = null
      const selector = targets.get(key) ?? key.slice(1)
      if (selector) {
        for (const el of this.doc.querySelectorAll(selector)) {
          const node = this.originals.get(el)
          if (node && el.getClientRects().length) {
            this.selected = { key, label, node }
            break
          }
        }
      }
    }
    this.showRing()
  }

  private showRing(): void {
    const target = this.hovered ?? this.selected
    const node = target && this.copies.get(target.node)
    this.ring.hidden = true
    if (!this.inspect || !target || !node?.isConnected) return
    const rect = node.getBoundingClientRect()
    const scale = this.frame.getBoundingClientRect().width / this.frame.offsetWidth
    const x = Math.max(0, rect.left * scale)
    const y = Math.max(0, rect.top * scale)
    const width = Math.min(this.viewport.clientWidth, rect.right * scale) - x
    const height = Math.min(this.viewport.clientHeight, rect.bottom * scale) - y
    if (width <= 0 || height <= 0) return
    this.ring.hidden = false
    this.ring.classList.toggle('is-hover', !!this.hovered && target.node !== this.selected?.node)
    this.ring.style.left = String(x) + 'px'
    this.ring.style.top = String(y) + 'px'
    this.ring.style.width = String(width) + 'px'
    this.ring.style.height = String(height) + 'px'
    const tagTop = y >= 26 ? -25 : y + height + 28 < this.viewport.clientHeight ? height + 3 : 5
    this.tag.style.top = String(tagTop) + 'px'
    this.tag.style.left = String(Math.max(-x, Math.min(0, this.viewport.clientWidth - x - 130))) + 'px'
    this.tag.textContent = target.label
  }
}

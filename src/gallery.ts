import type { PresetState, Wallpaper } from './library'
import {
  builtins,
  loadPreferences,
  savePreferences,
  openLibrary,
  readLibrary,
  readFile,
  linkedURL,
  updateLibrary,
} from './library'
import { Backdrop, inspect } from './media'
import {
  find,
  makeCard,
  template,
  icon,
  paintCategory,
  paintHero,
  paintTiles,
  renderFeatured,
} from './view'
import { defaultPreview, featured, scenes } from './discover'
import { canSortCatalog, catalogHeading, emptyMessage, isMine, visibleWallpapers } from './gallery/catalog'
import { Preview, framing, deleteFrame } from './frame'
import { studio } from './studio'
import { collect } from './collection'
import { customize } from './theme'
import { Appearance } from './theme/appearance'
import { removeTheme } from './theme/state'
import { paintDetails, paintPresetActions, setDetailsOpen, sizeLabel } from './gallery/details'
import { removePreset } from './gallery/preset-api'
import { PresetInstalls } from './gallery/preset-installs'
import type { NoticeTone, Workspace } from './controls'
import { setStars } from './controls'
import { Localizer } from './i18n'
import type { Language } from './i18n'

import { bundledCatalog, catalogWallpapers } from './catalog/library'
import { fetchCatalog } from './gallery/catalog-api'
import catalogStyles from './catalog.css'
import css from './gallery.css'
import styles from './lab.css'
import themeStyles from './theme.css'
import sidebarStyles from './sidebar.css'
import studioStyles from './studio.css'
import stars from './stars.css'
import vistaStyles from './vista.css'
import motion from './motion.css'
import studioShell from './studioShell.css'

export class Gallery {
  private readonly lifetime = new AbortController()
  private readonly host = document.createElement('div')
  private readonly root = this.host.attachShadow({ mode: 'open' })
  private readonly dialog: HTMLDialogElement
  private readonly confirm: HTMLDialogElement
  private readonly wall = new Backdrop(this.lifetime.signal)
  private readonly feature = new Preview()
  private readonly hover = new Preview()
  private readonly appearance = new Appearance(this.wall.element, this.lifetime.signal)
  private readonly localizer: Localizer
  private workspace: AbortController | undefined
  private readonly prefs = loadPreferences()
  private db: IDBDatabase | undefined
  private items = [...builtins]
  private highlights = featured(this.items)
  private catalogRevision = bundledCatalog.revision
  private newest = false
  private readonly initialized: Promise<void>
  private tab = 'discover'
  private heroIndex = 0
  private preview: Wallpaper | undefined
  private pending = ''
  private revision = 0
  private timer = 0
  private heroTimer = 0
  private badgeTimer = 0
  private toast = 0
  private target: Wallpaper | undefined
  private isBusy = false
  private warning = ''
  private readonly installs = new PresetInstalls(this.lifetime.signal, {
    changed: () => {
      this.refreshPresetActions()
    },
    installed: (id) => {
      this.onInstalled(id)
    },
    notify: (text, tone) => {
      this.notify(text, tone)
    },
  })
  private attached = false
  private readonly onOpen: (() => void) | undefined
  private readonly onClose: (() => void) | undefined
  private readonly onDesigning: ((studio: boolean) => void) | undefined
  private designingExpanded = false
  constructor(onOpen?: () => void, onClose?: () => void, onDesigning?: (studio: boolean) => void) {
    this.onOpen = onOpen
    this.onClose = onClose
    this.onDesigning = onDesigning
    this.host.id = 'whale-gallery'
    this.root.innerHTML =
      '<style>' +
      styles +
      css +
      themeStyles +
      sidebarStyles +
      studioStyles +
      stars +
      vistaStyles +
      motion +
      studioShell +
      catalogStyles +
      '</style>' +
      template
    this.dialog = find(this.root, 'dialog', HTMLDialogElement)
    this.dialog.classList.add('embedded')
    this.confirm = find(this.root, '#confirm', HTMLDialogElement)
    this.localizer = new Localizer(this.root, this.prefs.language)
    this.syncLanguageUi()
    this.host.hidden = true
    this.host.style.display = 'none'
    document.body.append(this.host)
    setStars(find(this.root, '.stage .wg-stars'), 36, '#fffbe9', 72, '星芒')
    renderFeatured(this.root, this.highlights)
    this.bindControls()
    this.bindImport()
    this.render()
    this.initialized = this.initialize()
  }
  private syncLanguageUi(): void {
    const language = this.prefs.language
    this.dialog.lang = language === 'en' ? 'en' : 'zh-CN'
    this.dialog.dataset.lang = language
    this.localizer.setLanguage(language)
    const toggle = find(this.root, '#appearance')
    const label = language === 'en' ? 'Switch to Chinese' : '切换至国际版（全英文界面）'
    toggle.title = label
    toggle.setAttribute('aria-label', label)
  }
  private setLanguage(language: Language): void {
    if (this.prefs.language === language) return
    this.prefs.language = language
    this.syncLanguageUi()
    this.persist()
    this.render()
    this.notify(language === 'en' ? 'Switched to English' : '已切换为中文界面')
    window.dispatchEvent(new CustomEvent('whale-gallery-language', { detail: language }))
  }
  private isVisible(): boolean {
    const view = this.host.ownerDocument.defaultView
    if (
      !view ||
      view.closed ||
      !this.attached ||
      !this.dialog.hasAttribute('open') ||
      !this.host.isConnected
    )
      return false
    const rect = this.host.getBoundingClientRect()
    return (
      rect.width > 2 &&
      rect.height > 2 &&
      rect.right > 0 &&
      rect.bottom > 0 &&
      rect.left < view.innerWidth &&
      rect.top < view.innerHeight
    )
  }
  get hostElement(): HTMLElement {
    return this.host
  }
  attach(container: HTMLElement | null): void {
    if (!container) return
    if (this.host.parentElement === container) return
    this.host.classList.add('wg-embedded')
    this.host.hidden = false
    this.host.style.display = 'flex'
    container.append(this.host)
    const background = this.root.querySelector<HTMLVideoElement>('video.wg-window-bg')
    if (background) void background.play().catch(() => undefined)
    this.attached = true
    this.syncNewBadges()
    if (!this.dialog.hasAttribute('open')) this.dialog.setAttribute('open', '')
    window.requestAnimationFrame(() => {
      if (!this.isAttached()) return
      this.live()
      this.schedule()
      this.syncHeroTimer()
    })
    if (this.warning) this.notify(this.warning, 'info')
    void this.initialized
      .then(async () => {
        if (!this.isAttached()) return
        if (this.prefs.autoUpdate) void this.checkCatalog('auto')
        await this.installs.refresh()
        if (!this.isAttached()) return
        const current = this.current()
        if (
          this.prefs.isEnabled &&
          !this.pending &&
          this.ready(current) &&
          this.wall.element.dataset.current !== current.id
        )
          void this.select(current)
      })
      .catch(() => undefined)
  }
  detach(container: HTMLElement): void {
    if (this.host.parentElement !== container) return
    this.attached = false
    clearTimeout(this.badgeTimer)
    if (this.workspace) this.leave()
    this.feature.clear()
    this.hover.clear()
    this.host.classList.remove('wg-embedded')
    this.host.hidden = true
    this.host.style.display = 'none'
    this.root.querySelector<HTMLVideoElement>('video.wg-window-bg')?.pause()
    document.body.append(this.host)
    this.schedule()
    this.syncHeroTimer()
  }
  private async initialize(): Promise<void> {
    try {
      const db = await openLibrary()
      if (this.lifetime.signal.aborted) {
        db.close()
        return
      }
      this.db = db
      const local = await readLibrary(db)
      this.items = [...local, ...this.items.filter((item) => item.presetId)]
    } catch {
      this.warning = '本地存储不可用，暂时只能使用内置壁纸'
    }
    if (this.stopped()) return
    await this.checkCatalog('local')
    if (this.stopped()) return
    try {
      await this.installs.refresh()
    } catch {
      this.warning = '无法读取动态壁纸状态，请稍后重新打开壁纸库'
    }
    if (this.stopped()) return
    this.render()
    if (this.prefs.isEnabled && !this.revision) {
      const current = this.current()
      if (this.ready(current)) await this.select(current)
      else this.notify('「' + current.name + '」尚未安装，点击“安装壁纸”后即可显示', 'info')
    }
  }
  private async checkCatalog(mode: 'local' | 'auto' | 'manual'): Promise<void> {
    const button = find(this.root, '#catalogRefresh', HTMLButtonElement)
    if (mode === 'manual') {
      button.disabled = true
      button.textContent = '检查中…'
    }
    try {
      const { catalog, archived } = await fetchCatalog(mode, this.lifetime.signal)
      if (this.stopped()) return
      if (catalog.revision <= this.catalogRevision) {
        if (mode === 'manual') this.notify('壁纸库已是最新', 'info')
        return
      }
      const official = catalogWallpapers(catalog.wallpapers, archived)
      this.items = [...this.items.filter((item) => !item.presetId), ...official]
      this.catalogRevision = catalog.revision
      if (this.preview?.presetId) this.preview = official.find((item) => item.id === this.preview?.id)
      this.highlights = featured(official)
      this.heroIndex = 0
      renderFeatured(this.root, this.highlights)
      delete find(this.root, '.related').dataset.for
      delete find(this.root, '.cover').dataset.id
      if (mode === 'local') return
      await this.installs.refresh().catch(() => undefined)
      if (this.stopped()) return
      this.render()
      if (mode === 'manual') this.notify('壁纸库已更新')
    } catch {
      if (mode === 'manual' && !this.stopped()) this.notify('检查更新失败，继续使用本地壁纸库', 'error')
    } finally {
      if (mode === 'manual') {
        button.disabled = false
        button.textContent = '检查更新'
      }
    }
  }
  private current(): Wallpaper {
    const item =
      this.items.find((entry) => entry.id === this.prefs.current) ??
      scenes.find((entry) => entry.id === this.prefs.current) ??
      builtins[0]
    if (!item) throw new Error('Empty gallery')
    return item
  }
  private isDiscover(): boolean {
    return this.tab === 'discover' && !this.search().value.trim()
  }
  private inspected(): Wallpaper {
    return this.preview ?? (this.isDiscover() ? defaultPreview : this.current())
  }
  private presetOf(item: Wallpaper): PresetState | undefined {
    return item.presetId ? this.installs.states.get(item.presetId) : undefined
  }
  private ready(item: Wallpaper): boolean {
    const preset = this.presetOf(item)
    return !item.presetId || !!preset?.installed
  }
  private isAttached(): boolean {
    return this.attached && !this.stopped()
  }
  private stopped(): boolean {
    return this.lifetime.signal.aborted
  }
  private syncDesigning(studio: boolean): void {
    if (this.designingExpanded === studio) return
    this.designingExpanded = studio
    this.onDesigning?.(studio)
  }
  private onInstalled(id: string): void {
    const item = this.items.find((entry) => entry.presetId === id)
    if (!item) return
    this.notify('「' + item.name + '」已安装')
    // Only resume a previously selected wallpaper. Installing a preview keeps the current wallpaper.
    if (!this.pending && this.prefs.isEnabled && this.prefs.current === item.id)
      void this.select(item, '已应用「' + item.name + '」')
  }
  private refreshPresetActions(): void {
    const item = this.inspected()
    paintPresetActions(this.root, item, this.presetOf(item), !!this.workspace)
  }
  private readonly search = (): HTMLInputElement => find(this.root, '#searchWall', HTMLInputElement)
  private visible(tab = this.tab): Wallpaper[] {
    return visibleWallpapers({
      tab,
      query: this.search().value,
      newest: this.newest,
      language: this.prefs.language,
      items: this.items,
      favorites: this.prefs.favorites,
      downloads: this.prefs.downloads,
      presets: this.installs.states,
      inspected: this.inspected(),
    })
  }
  private navigate(tab: string, clearSearch = false): void {
    if (clearSearch) this.search().value = ''
    this.tab = tab
    this.preview = undefined
    setDetailsOpen(this.root, this.dialog, false)
    this.render()
    this.resetScroll()
    this.syncHeroTimer()
    this.revealView()
  }
  private reveal(element: HTMLElement | null, distance = 8): void {
    if (!element || element.hidden || !element.isConnected) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    for (const animation of element.getAnimations()) {
      if (animation.id === 'wg-reveal') animation.cancel()
    }
    element.animate(
      [
        { opacity: 0, transform: 'translateY(' + String(distance) + 'px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ],
      { duration: 280, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', id: 'wg-reveal' },
    )
  }
  private revealView(): void {
    if (this.isDiscover()) {
      this.reveal(find(this.root, '.discover'), 10)
      return
    }
    this.reveal(find(this.root, '.grid'), 8)
    const empty = find(this.root, '.empty')
    if (empty.textContent) this.reveal(empty, 8)
  }
  private toggleFavorite(item: Wallpaper): void {
    const list = this.prefs.favorites
    const isSaved = list.includes(item.id)
    this.prefs.favorites = isSaved ? list.filter((entry) => entry !== item.id) : [...list, item.id]
    this.persist()
    this.render()
    this.notify(isSaved ? '已取消收藏「' + item.name + '」' : '已收藏「' + item.name + '」')
  }
  private async download(item: Wallpaper): Promise<void> {
    if (!this.ready(item)) {
      this.notify('请先安装壁纸后再下载到本地', 'info')
      return
    }
    try {
      let url = item.source ?? linkedURL(item.linked)
      let format = item.format
      if (!url && this.db) {
        const file = await readFile(this.db, item.id)
        format ??= file.type.split('/')[1]
        url = URL.createObjectURL(file)
      }
      if (!url) throw new Error('无法读取原文件')
      const link = this.root.ownerDocument.createElement('a')
      link.href = url
      link.download = item.name + '.' + (format?.toLowerCase() || (item.isVideo ? 'mp4' : 'jpg'))
      link.click()
      if (url.startsWith('blob:'))
        window.setTimeout(() => {
          URL.revokeObjectURL(url)
        }, 60000)
      if (item.source && !this.prefs.downloads.includes(item.id)) {
        this.prefs.downloads.push(item.id)
        this.persist()
        this.render()
      }
      this.notify('已发起下载「' + item.name + '」')
    } catch {
      this.notify('文件读取失败，请重试', 'error')
    }
  }
  private clearNotice(): void {
    clearTimeout(this.toast)
    const status = find(this.root, '[role=status]')
    status.replaceChildren()
    delete status.dataset.tone
  }
  notify(message: string, tone: NoticeTone = 'success'): void {
    const status = find(this.root, '[role=status]')
    status.dataset.tone = tone
    const mark = document.createElement('span')
    mark.className = 'notice-icon'
    mark.innerHTML = icon(tone === 'error' ? 'close' : tone === 'info' ? 'info' : 'check')
    const text = document.createElement('span')
    text.className = 'notice-text'
    text.textContent = message
    status.replaceChildren(mark, text)
    this.localizer.refresh()
    clearTimeout(this.toast)
    this.toast = window.setTimeout(
      () => {
        status.replaceChildren()
        delete status.dataset.tone
      },
      tone === 'error' ? 5000 : 3200,
    )
  }
  private persist(): void {
    if (!savePreferences(this.prefs)) this.notify('无法保存偏好，重启后可能重置', 'error')
  }
  private render(): void {
    const items = this.visible()
    const mine = isMine(this.tab)
    find(this.root, '#categoryBar').hidden = mine
    find(this.root, '.mine-bar').hidden = !mine
    for (const tab of this.root.querySelectorAll<HTMLElement>('[data-tab]')) {
      const key = tab.dataset.tab
      tab.setAttribute('aria-pressed', String(this.tab === key))
      const count = this.visible(key).length
      find(tab, 'small').textContent = String(count)
    }
    this.hover.clear()
    find(this.root, '.grid').replaceChildren(
      ...items.map((item) => {
        const card = makeCard(item, this.prefs.favorites.includes(item.id))
        if (this.ready(item) && (!item.source || item.isVideo)) {
          const target = find(card, '.choose')
          card.onpointerenter = () => {
            void this.hover.show(target, item, this.db, false)
          }
          card.onpointerleave = () => {
            this.hover.clear()
          }
        }
        return card
      }),
    )
    find(this.root, '.empty').textContent = items.length ? '' : emptyMessage(this.tab, this.search().value)
    this.paintDiscover()
    this.syncNewBadges()
    this.refresh()
    this.localizer.refresh()
  }
  private paintDiscover(): void {
    const discover = find(this.root, '.discover')
    const catalog = find(this.root, '.catalog')
    const isDiscover = this.isDiscover()
    discover.hidden = !isDiscover
    find(this.root, '.discover-end').hidden = !isDiscover
    catalog.hidden = isDiscover
    const { title, active } = catalogHeading(this.tab)
    const tools = find(this.root, '.catalog-tools')
    const heading = isDiscover ? find(discover, '.latest-heading') : find(catalog, '.library-head')
    if (tools.parentElement !== heading) heading.insertBefore(tools, heading.querySelector('.density'))
    tools.hidden = !isDiscover && !canSortCatalog(this.tab)
    find(discover, '.latest-heading h3').textContent = this.newest ? '最新壁纸' : '热门壁纸'
    find(catalog, '#resultTitle').textContent = this.newest && this.tab === 'hot' ? '最新壁纸' : title
    for (const nav of this.root.querySelectorAll<HTMLElement>('.vista-nav [data-route]'))
      nav.setAttribute('aria-current', nav.dataset.route === active ? 'page' : 'false')
    if (!isDiscover) return
    for (const card of discover.querySelectorAll<HTMLElement>('.genres button')) {
      paintCategory(card, this.visible(card.dataset.route))
    }
    paintHero(this.root, this.heroIndex)
    paintTiles(find(discover, '.recent'), this.visible('latest'), this.prefs.favorites)
  }
  private syncNewBadges(): void {
    clearTimeout(this.badgeTimer)
    if (!this.isAttached()) return
    const now = Date.now()
    let next = Infinity
    for (const badge of this.root.querySelectorAll<HTMLElement>('.new-badge')) {
      const expiresAt = Number(badge.dataset.expiresAt)
      if (expiresAt <= now) badge.remove()
      else next = Math.min(next, expiresAt)
    }
    if (next === Infinity) return
    this.badgeTimer = window.setTimeout(() => {
      this.syncNewBadges()
    }, next - now)
  }
  private resetScroll(): void {
    find(this.root, '.workspace').scrollTop = 0
    find(this.root, '.library .scroll').scrollTop = 0
    find(this.root, '.current-panel').scrollTop = 0
    this.syncBackToTop()
  }
  private syncBackToTop(): void {
    const button = find(this.root, '#backToTop', HTMLButtonElement)
    const library = find(this.root, '.library .scroll')
    const workspace = find(this.root, '.workspace')
    button.hidden = Math.max(library.scrollTop, workspace.scrollTop) < 80
  }
  private previewWallpaper(item: Wallpaper): void {
    this.preview = item
    this.refresh()
    setDetailsOpen(this.root, this.dialog, true)
    this.syncHeroTimer()
  }
  private closeDetails(): void {
    if (!this.dialog.classList.contains('details-open') && !this.preview) return
    this.preview = undefined
    setDetailsOpen(this.root, this.dialog, false)
    this.refresh()
  }
  private refresh(): void {
    const item = this.current()
    const preview = this.inspected()
    const ready = this.ready(item)
    const enabled = this.prefs.isEnabled && ready
    this.dialog.classList.toggle('off', !enabled)
    paintDetails(this.root, {
      preview,
      preset: this.presetOf(preview),
      favorites: this.prefs.favorites,
      items: this.items,
      visible: this.isVisible(),
    })
    for (const card of this.root.querySelectorAll('article')) {
      find(card, '.choose').setAttribute('aria-pressed', String(enabled && card.dataset.id === item.id))
    }
    this.wall.adjust(this.prefs)
    this.appearance.apply(item.id, enabled)
    this.refreshPresetActions()
    this.live()
    this.localizer.refresh()
  }
  private live(): void {
    if (!this.isVisible() || this.workspace || document.hidden) {
      this.feature.clear()
      this.hover.clear()
      return
    }
    const item = this.inspected()
    const container = find(this.root, '.live-cover')
    if (this.ready(item) && (!item.source || item.isVideo))
      void this.feature.show(container, item, this.db, false)
    else this.feature.clear()
  }
  private async select(item: Wallpaper, notice?: string): Promise<boolean> {
    if (!this.ready(item)) {
      this.notify('「' + item.name + '」尚未安装，请先点击“安装壁纸”', 'info')
      this.refresh()
      return false
    }
    const revision = ++this.revision
    this.pending = item.id
    try {
      if (!(await this.wall.switchTo(item, this.db)) || this.revision !== revision) return false
      if (notice || this.prefs.current !== item.id) this.preview = item
      this.prefs.current = item.id
      this.prefs.isEnabled = true
      this.persist()
      if (notice) this.notify(notice)
      return true
    } catch {
      if (revision !== this.revision) return false
      this.notify('加载失败，已保留原背景', 'error')
      if (!this.wall.element.dataset.current) this.prefs.isEnabled = false
      return false
    } finally {
      if (revision === this.revision) {
        this.pending = ''
        this.refresh()
        this.schedule()
      }
    }
  }
  private move(step: number, isAutomatic = false): void {
    const available = this.items.filter((entry) => this.ready(entry))
    const group = this.visible().filter((entry) => this.ready(entry))
    const items = isAutomatic || !group.length ? available : group
    if (!items.length) return
    const at = items.findIndex((entry) => entry.id === (this.pending || this.prefs.current))
    const skip = step || 1 + Math.floor(Math.random() * (items.length - 1))
    const next = items[at < 0 ? 0 : (at + skip + items.length) % items.length]
    if (next) void this.select(next, isAutomatic ? undefined : '已应用「' + next.name + '」')
  }
  private schedule(): void {
    clearTimeout(this.timer)
    if (
      !this.prefs.interval ||
      !this.prefs.isEnabled ||
      !this.ready(this.current()) ||
      document.hidden ||
      this.isVisible()
    )
      return
    this.timer = window.setTimeout(() => {
      this.move(1, true)
    }, this.prefs.interval * 60000)
  }
  private advanceHero(): void {
    if (!this.highlights.length) return
    this.heroIndex = (this.heroIndex + 1) % this.highlights.length
    paintHero(this.root, this.heroIndex)
    this.localizer.refresh()
  }
  private canRotateHero(): boolean {
    return (
      !this.stopped() &&
      this.attached &&
      !this.workspace &&
      this.isDiscover() &&
      !this.host.ownerDocument.hidden
    )
  }
  private syncHeroTimer(): void {
    clearInterval(this.heroTimer)
    if (!this.canRotateHero()) return
    this.heroTimer = window.setInterval(() => {
      if (this.canRotateHero() && this.isVisible()) this.advanceHero()
    }, 5000)
  }
  private eventElement(event: Event): Element | null {
    const target = event.target
    const view = this.host.ownerDocument.defaultView
    return target instanceof Element || (view && target instanceof view.Element) ? target : null
  }
  private bindPressFeedback(signal: AbortSignal): void {
    this.root.addEventListener(
      'pointerdown',
      (event) => {
        if ((event as PointerEvent).button !== 0) return
        const target = this.eventElement(event)?.closest<HTMLElement>('button, summary, [role="button"]')
        if (!target || target.matches(':disabled')) return
        const win = target.ownerDocument.defaultView
        if (!win || win.matchMedia('(prefers-reduced-motion: reduce)').matches) return
        const scale = target.getBoundingClientRect().width >= 180 ? 0.985 : 0.965
        const press = target.animate([{ scale: 1 }, { scale }], {
          duration: 110,
          easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
          fill: 'both',
        }) as Animation | undefined
        if (!press || typeof press.addEventListener !== 'function') return
        let settled = false
        const release = (): void => {
          if (settled) return
          settled = true
          win.removeEventListener('pointerup', release)
          win.removeEventListener('pointercancel', release)
          win.removeEventListener('blur', release)
          press.addEventListener(
            'finish',
            () => {
              press.cancel()
            },
            { once: true },
          )
          press.reverse()
        }
        win.addEventListener('pointerup', release, { once: true })
        win.addEventListener('pointercancel', release, { once: true })
        win.addEventListener('blur', release, { once: true })
      },
      { signal, passive: true },
    )
  }
  private dispatchClick(event: MouseEvent): void {
    const button = this.eventElement(event)?.closest('button')
    if (!button) return
    const tab = button.dataset.route || button.dataset.tab
    if (tab) {
      this.navigate(tab, !!button.dataset.route)
      return
    }
    if (button.dataset.slide) {
      this.heroIndex = Number(button.dataset.slide) || 0
      paintHero(this.root, this.heroIndex)
      this.localizer.refresh()
      this.syncHeroTimer()
      return
    }
    if (button.dataset.preview) {
      const item = [...this.items, ...scenes].find((entry) => entry.id === button.dataset.preview)
      if (!item) return
      if (button.closest('.hero') && button.dataset.heroIndex !== undefined) {
        this.heroIndex = Number(button.dataset.heroIndex) || 0
        paintHero(this.root, this.heroIndex)
        this.localizer.refresh()
      }
      this.previewWallpaper(item)
      return
    }
    const id = button.closest('article')?.dataset.id
    const item = [...this.items, ...scenes].find((entry) => entry.id === id)
    if (!item) return
    if (button.classList.contains('inspect')) this.previewWallpaper(item)
    if (button.classList.contains('choose')) {
      this.previewWallpaper(item)
      // Opening a wallpaper only reveals its details. Installing is reserved for the
      // explicit button inside the details panel.
      if (!this.ready(item)) return
      const active = this.prefs.current === item.id && this.wall.element.dataset.current === item.id
      void this.select(item, active ? '「' + item.name + '」正在使用' : '已应用「' + item.name + '」')
    }
    if (button.classList.contains('favorite')) this.toggleFavorite(item)
    if (button.classList.contains('delete') && !item.source) {
      this.target = item
      find(this.confirm, 'h3').textContent = item.project ? '移除这件作品？' : '移除这张壁纸？'
      find(this.confirm, 'p').textContent = item.project
        ? '“' + item.name + '”将从本地作品库移除，且无法恢复。'
        : '“' + item.name + '” 将从本地壁纸库移除，电脑上的源文件会保留。'
      this.confirm.showModal()
      this.localizer.refresh()
    }
  }
  private async remove(): Promise<void> {
    const item = this.target
    this.confirm.close()
    if (!item) return
    if (item.presetId) {
      await this.uninstallPreset(item)
      return
    }
    if (!this.db || item.source) return
    try {
      await updateLibrary(this.db, item)
      removeTheme(item.id)
      deleteFrame(item.id)
      if (this.lifetime.signal.aborted) return
      if (this.preview?.id === item.id) this.preview = undefined
      this.items = this.items.filter((entry) => entry.id !== item.id)
      this.prefs.favorites = this.prefs.favorites.filter((id) => id !== item.id)
      const isSelected = this.prefs.current === item.id
      if (isSelected) this.prefs.current = builtins[0]?.id ?? ''
      if ((isSelected && this.prefs.isEnabled) || this.pending === item.id)
        await this.select(this.current())
      this.render()
      this.persist()
      this.notify('已移除「' + item.name + '」')
    } catch {
      this.notify('移除失败，请重试', 'error')
    }
  }
  private async uninstallPreset(item: Wallpaper): Promise<void> {
    if (!item.presetId) return
    const preset = this.presetOf(item)
    const size = sizeLabel(preset?.bytes ?? 0)
    if (this.prefs.current === item.id) {
      const fallback =
        this.items.find((entry) => entry.id !== item.id && this.ready(entry)) ??
        builtins.find((entry) => !entry.isVideo) ??
        builtins[0]
      if (fallback) {
        this.prefs.current = fallback.id
        if (this.prefs.isEnabled) await this.select(fallback)
      }
    }
    try {
      await removePreset(item.presetId)
      removeTheme(item.id)
      deleteFrame(item.id)
      this.prefs.downloads = this.prefs.downloads.filter((id) => id !== item.id)
      if (this.preview?.id === item.id) this.preview = undefined
      this.persist()
      await this.installs.refresh()
      this.render()
      this.notify('已卸载「' + item.name + '」' + (size ? '，释放 ' + size : ''))
    } catch {
      this.notify('卸载失败，请重试', 'error')
    }
  }
  private leave(): void {
    this.workspace?.abort()
    this.workspace = undefined
    this.preview = undefined
    setDetailsOpen(this.root, this.dialog, false)
    this.dialog.classList.remove('designing', 'theme-mode')
    this.syncDesigning(false)
    find(this.root, '.lab').replaceChildren()
    this.resetScroll()
    const background = this.root.querySelector<HTMLVideoElement>('video.wg-window-bg')
    if (background) void background.play().catch(() => undefined)
    this.refresh()
    this.syncHeroTimer()
    this.revealView()
  }
  private enter(mode: string): void {
    this.clearNotice()
    if (!this.db || this.isBusy || this.pending) {
      this.notify('请等待壁纸库加载完成', 'info')
      return
    }
    if (mode === 'theme' && !this.prefs.isEnabled) {
      this.notify('请先开启显示壁纸', 'info')
      return
    }
    const root = find(this.root, '.lab')
    const ctrl = new AbortController()
    this.workspace = ctrl
    const work: Workspace = {
      db: this.db,
      signal: ctrl.signal,
      root,
      item: this.current(),
      items: this.items,
      applied: this.prefs.current,
      edit: async (target) => {
        if (this.workspace !== ctrl) return
        this.leave()
        await this.select(target)
        this.enter('studio')
      },
      notify: (message, tone) => {
        this.notify(message, tone)
      },
      back: () => {
        this.leave()
      },
      accept: async (items) => {
        if (ctrl.signal.aborted || !items[0]) return
        this.items = [...items, ...this.items]
        this.search().value = ''
        this.tab = items[0].project ? 'works' : 'synced'
        this.leave()
        this.render()
        this.resetScroll()
        await this.select(items[0])
      },
    }
    this.preview = undefined
    setDetailsOpen(this.root, this.dialog, false)
    this.dialog.classList.add('designing')
    this.syncDesigning(mode === 'studio')
    this.syncHeroTimer()
    this.root.querySelector<HTMLVideoElement>('video.wg-window-bg')?.pause()
    this.live()
    this.resetScroll()
    if (mode === 'studio')
      void studio(work).catch(() => {
        if (!ctrl.signal.aborted) {
          this.leave()
          this.notify('工作台打开失败', 'error')
        }
      })
    else if (mode === 'theme') customize(work, this.appearance)
    else if (mode === 'frame') framing(work, this.wall.element)
    else collect(work)
    if (mode !== 'studio') find(root, '#back').onclick = work.back
  }
  private bindControls(): void {
    const signal = this.lifetime.signal
    this.bindPressFeedback(signal)
    const click = (id: string, fn: () => void): void => {
      find(this.root, '#' + id).onclick = fn
    }
    click('create', () => {
      this.enter('studio')
    })
    const toggleFavorite = (): void => {
      this.toggleFavorite(this.inspected())
    }
    click('favCurrent', toggleFavorite)
    click('stageFavorite', toggleFavorite)
    click('downloadWall', () => {
      void this.download(this.inspected())
    })
    click('applyWall', () => {
      const item = this.inspected()
      void this.select(item, '已应用「' + item.name + '」')
    })
    click('featureHelp', () => {
      this.notify('点击圆点切换精选，点击图片预览，选择“应用”后更换背景。', 'info')
    })
    click('advance', () => {
      this.advanceHero()
      this.syncHeroTimer()
    })
    click('appearance', () => {
      this.setLanguage(this.prefs.language === 'en' ? 'zh' : 'en')
    })
    this.search().oninput = () => {
      this.render()
      this.resetScroll()
      this.syncHeroTimer()
    }
    const density = (dense: boolean): void => {
      find(this.root, '.grid').classList.toggle('dense', dense)
      find(this.root, '#dense').setAttribute('aria-pressed', String(dense))
      find(this.root, '#normal').setAttribute('aria-pressed', String(!dense))
    }
    density(false)
    click('dense', () => {
      density(true)
    })
    click('normal', () => {
      density(false)
    })
    for (const id of ['theme', 'sync'])
      click(id, () => {
        this.enter(id)
      })
    for (const menu of this.root.querySelectorAll<HTMLDetailsElement>('details.menu')) {
      menu.addEventListener('click', (event) => {
        if (this.eventElement(event)?.closest('.menu-panel button')) menu.open = false
      })
    }
    for (const summary of this.root.querySelectorAll<HTMLElement>('details.menu > summary'))
      summary.addEventListener('click', () => {
        for (const menu of this.root.querySelectorAll<HTMLDetailsElement>('details.menu'))
          if (menu !== summary.parentElement) menu.open = false
      })
    click('close', () => {
      if (this.onClose) this.onClose()
      else this.detach(this.host.parentElement ?? this.host)
    })
    click('closeDetails', () => {
      this.closeDetails()
    })
    click('backToTop', () => {
      const behavior: ScrollBehavior = matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth'
      find(this.root, '.library .scroll').scrollTo({ top: 0, behavior })
      find(this.root, '.workspace').scrollTo({ top: 0, behavior })
    })
    const syncBackToTop = (): void => {
      this.syncBackToTop()
    }
    find(this.root, '.library .scroll').addEventListener('scroll', syncBackToTop, {
      passive: true,
      signal,
    })
    find(this.root, '.workspace').addEventListener('scroll', syncBackToTop, {
      passive: true,
      signal,
    })
    click('cancel', () => {
      this.confirm.close()
    })
    click('remove', () => {
      void this.remove()
    })
    const auto = find(this.root, '#catalogAuto', HTMLInputElement)
    auto.checked = this.prefs.autoUpdate
    auto.onchange = () => {
      this.prefs.autoUpdate = auto.checked
      this.persist()
      if (auto.checked) void this.checkCatalog('auto')
    }
    click('catalogRefresh', () => {
      void this.checkCatalog('manual')
    })
    const sort = find(this.root, '#catalogSort', HTMLSelectElement)
    sort.onchange = () => {
      this.newest = sort.value === 'newest'
      this.render()
    }
    click('presetPause', () => {
      void this.installs.togglePause(this.inspected())
    })
    click('presetInstall', () => {
      void this.installs.toggle(this.inspected())
    })
    click('presetRemove', () => {
      const item = this.inspected()
      const preset = this.presetOf(item)
      if (!preset?.installed || preset.bundled || preset.state) return
      this.target = item
      find(this.confirm, 'h3').textContent = '卸载这张壁纸？'
      find(this.confirm, 'p').textContent = item.archived
        ? '该壁纸已下架，卸载后无法重新安装。'
        : '“' + item.name + '”将从本机移除（释放 ' + sizeLabel(preset.bytes) + '），之后可随时重新安装。'
      this.confirm.showModal()
      this.localizer.refresh()
    })
    this.dialog.onclick = (event) => {
      if (this.workspace) return
      for (const menu of this.root.querySelectorAll<HTMLDetailsElement>('details.menu'))
        if (menu.open && !menu.contains(this.eventElement(event))) menu.open = false
      this.dispatchClick(event)
    }
    this.dialog.onkeydown = (event) => {
      if (event.key === 'Escape') {
        const menus = [...this.root.querySelectorAll<HTMLDetailsElement>('details.menu')].filter(
          (menu) => menu.open,
        )
        if (menus.length) {
          event.preventDefault()
          for (const menu of menus) menu.open = false
          return
        }
      }
      if (
        event.key === 'Escape' &&
        this.dialog.classList.contains('details-open') &&
        !this.workspace &&
        !this.confirm.open
      ) {
        event.preventDefault()
        this.closeDetails()
        return
      }
      if (this.workspace || this.confirm.open || this.eventElement(event)?.matches('input, select')) return
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault()
        this.move(event.key === 'ArrowLeft' ? -1 : 1)
      }
    }
    document.addEventListener(
      'keydown',
      (event) => {
        if (
          event.altKey &&
          event.shiftKey &&
          !event.ctrlKey &&
          !event.metaKey &&
          event.code === 'KeyW' &&
          !event.repeat &&
          !this.workspace &&
          !this.confirm.open
        ) {
          event.preventDefault()
          this.onOpen?.()
        }
      },
      { signal },
    )
    document.addEventListener(
      'visibilitychange',
      () => {
        this.syncNewBadges()
        this.live()
        this.schedule()
        this.syncHeroTimer()
      },
      { signal },
    )
  }
  private bindImport(): void {
    const input = find(this.root, '#files', HTMLInputElement)
    find(this.root, '#import').onclick = () => {
      input.click()
    }
    input.onchange = () => {
      if (input.files) void this.importFiles([...input.files])
      input.value = ''
    }
    this.dialog.ondragover = (event) => {
      event.preventDefault()
      event.stopPropagation()
      if (this.workspace) return
      if (event.dataTransfer?.types.includes('Files')) this.dialog.classList.add('drag')
    }
    this.dialog.ondragleave = (event) => {
      if (!(event.relatedTarget instanceof Node) || !this.dialog.contains(event.relatedTarget))
        this.dialog.classList.remove('drag')
    }
    this.dialog.ondrop = (event) => {
      event.preventDefault()
      event.stopPropagation()
      this.dialog.classList.remove('drag')
      if (!this.workspace && event.dataTransfer) void this.importFiles([...event.dataTransfer.files])
    }
  }
  private async importFiles(files: File[]): Promise<void> {
    if (!this.db) {
      this.notify('本地存储暂不可用', 'error')
      return
    }
    if (!files.length || this.isBusy) return
    const button = find(this.root, '#import', HTMLButtonElement)
    this.isBusy = true
    button.disabled = true
    this.notify('正在导入 ' + String(files.length) + ' 个文件…', 'info')
    const signal = this.lifetime.signal
    const added: Wallpaper[] = []
    let reason = ''
    try {
      for (const file of files) {
        if (signal.aborted) return
        try {
          const entry = await inspect(file, signal)
          if (this.lifetime.signal.aborted) return
          await updateLibrary(this.db, entry, file)
          added.push(entry)
        } catch (error) {
          reason =
            error instanceof DOMException && error.name === 'QuotaExceededError'
              ? '本地存储空间不足'
              : error instanceof Error
                ? error.message
                : '格式不受支持'
        }
      }
      if (signal.aborted) return
      const first = added[0]
      if (first) {
        this.items = [...added, ...this.items]
        this.search().value = ''
        this.tab = 'downloaded'
        this.render()
        this.resetScroll()
        await this.select(first)
      }
      const failed = files.length - added.length
      this.notify(
        '已导入 ' +
          String(added.length) +
          ' 个文件' +
          (failed ? '，跳过 ' + String(failed) + ' 个文件。' + reason : ''),
        added.length ? (failed ? 'info' : 'success') : 'error',
      )
    } finally {
      this.isBusy = false
      button.disabled = false
    }
  }
  dispose(): void {
    if (this.stopped()) return
    this.revision++
    this.syncDesigning(false)
    this.workspace?.abort()
    this.lifetime.abort()
    this.hover.clear()
    this.feature.clear()
    this.localizer.disconnect()
    this.wall.element.remove()
    this.host.remove()
    clearTimeout(this.timer)
    clearInterval(this.heroTimer)
    clearTimeout(this.badgeTimer)
    clearTimeout(this.toast)
    this.db?.close()
  }
}

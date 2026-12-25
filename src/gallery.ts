import type { PresetState, Wallpaper } from './library'
import {
  builtins,
  categories,
  loadPreferences,
  savePreferences,
  openLibrary,
  readLibrary,
  readFile,
  linkedURL,
  updateLibrary,
} from './library'
import { Backdrop, inspect } from './media'
import { find, makeCard, template, icon, paintHero, paintTiles } from './view'
import { collections, defaultPreview, highlights, labelsFor, matches, relatedTo, scenes } from './discover'
import css from './gallery.css'

import { Preview, framing, deleteFrame } from './frame'
import { studio } from './studio'
import { collect } from './collection'
import { Appearance, customize } from './theme'
import type { NoticeTone, Workspace } from './controls'
import { setStars } from './controls'
import { Localizer } from './i18n'
import type { Language } from './i18n'
import styles from './lab.css'
import themeStyles from './theme.css'
import sidebarStyles from './sidebar.css'
import studioStyles from './studio.css'
import stars from './stars.css'
import vistaStyles from './vista.css'
import motion from './motion.css'
import studioShell from './studioShell.css'
const categoryKeys: ReadonlySet<string> = new Set(categories.map(({ key }) => key))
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
  private tab = 'discover'
  private mineTab: 'downloaded' | 'works' | 'synced' = 'downloaded'
  private heroIndex = 0
  private preview: Wallpaper | undefined
  private pending = ''
  private revision = 0
  private timer = 0
  private heroTimer = 0
  private toast = 0
  private target: Wallpaper | undefined
  private isBusy = false
  private warning = ''
  private disposed = false
  private presets = new Map<string, PresetState>()
  private polling = false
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
      '<style>' + styles + css + themeStyles + sidebarStyles + studioStyles + stars + vistaStyles + motion + studioShell + '</style>' + template
    this.dialog = find(this.root, 'dialog', HTMLDialogElement)
    this.dialog.classList.add('embedded')
    this.confirm = find(this.root, '#confirm', HTMLDialogElement)
    this.localizer = new Localizer(this.root, this.prefs.language)
    this.syncLanguageUi()
    this.host.hidden = true
    this.host.style.display = 'none'
    document.body.append(this.host)
    setStars(find(this.root, '.stage .wg-stars'), 36, '#fffbe9', 72, '星芒')
    this.bindControls()
    this.bindImport()
    this.render()
    void this.initialize()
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
    if (!this.dialog.hasAttribute('open')) this.dialog.setAttribute('open', '')
    window.requestAnimationFrame(() => {
      if (!this.attached || this.disposed) return
      this.live()
      this.schedule()
      this.syncHeroTimer()
    })
    if (this.warning) this.notify(this.warning, 'info')
    void this.fetchPresets()
      .then(() => {
        if (this.disposed || !this.attached) return
        if (this.hasActivePreset()) void this.pollPresets()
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
      this.items = [...local, ...builtins]
    } catch {
      this.warning = '本地存储不可用，暂时只能使用内置壁纸'
    }
    if (this.stopped()) return
    try {
      await this.fetchPresets()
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
  private current(): Wallpaper {
    const item = this.items.find((entry) => entry.id === this.prefs.current)
      ?? scenes.find((entry) => entry.id === this.prefs.current)
      ?? builtins[0]
    if (!item) throw new Error('Empty gallery')
    return item
  }
  private inspected(): Wallpaper {
    const isHome = this.tab === 'discover' && !this.search().value.trim()
    return this.preview ?? (isHome ? defaultPreview : this.current())
  }
  private presetOf(item: Wallpaper): PresetState | undefined {
    return item.presetId ? this.presets.get(item.presetId) : undefined
  }
  private ready(item: Wallpaper): boolean {
    const preset = this.presetOf(item)
    return !preset || preset.installed
  }
  private sizeLabel(bytes: number): string {
    if (!bytes) return ''
    if (bytes >= 1024 * 1024 * 1024) return (bytes / 1024 / 1024 / 1024).toFixed(1) + ' GB'
    if (bytes >= 1024 * 1024) return (bytes / 1024 / 1024).toFixed(1) + ' MB'
    return String(Math.max(1, Math.round(bytes / 1024))) + ' KB'
  }
  private stopped(): boolean {
    return this.disposed || this.lifetime.signal.aborted
  }
  private syncDesigning(studio: boolean): void {
    if (this.designingExpanded === studio) return
    this.designingExpanded = studio
    this.onDesigning?.(studio)
  }
  private hasActivePreset(): boolean {
    for (const preset of this.presets.values())
      if (preset.state === 'downloading' || preset.state === 'verifying' || preset.state === 'cancelling')
        return true
    return false
  }
  private presetError(code: string | undefined): string {
    if (code === 'checksum-failed' || code === 'verify-failed') return '文件校验失败，请重试'
    if (code === 'archive-unpack-failed') return '安装包解压失败，请重试'
    if (code === 'download-failed' || code === 'server-range' || code === 'npm-download-failed')
      return '下载失败，请检查网络或代理后重试'
    return '安装失败，请重试'
  }
  private async fetchPresets(): Promise<void> {
    const response = await fetch(new URL('whale-gallery/presets', document.baseURI).href, {
      credentials: 'same-origin',
      cache: 'no-store',
    })
    if (!response.ok) throw new Error('preset-status ' + String(response.status))
    const data: unknown = await response.json()
    if (!data || typeof data !== 'object' || !Array.isArray((data as { presets?: unknown }).presets))
      throw new Error('preset-status malformed')
    const previous = this.presets
    const next = new Map<string, PresetState>()
    for (const value of (data as { presets: unknown[] }).presets) {
      if (!value || typeof value !== 'object') continue
      const preset = value as Partial<PresetState>
      if (typeof preset.id !== 'string' || typeof preset.installed !== 'boolean') continue
      next.set(preset.id, {
        id: preset.id,
        isVideo: !!preset.isVideo,
        bytes: typeof preset.bytes === 'number' ? preset.bytes : 0,
        installed: preset.installed,
        bundled: !!preset.bundled,
        state: preset.state,
        received: typeof preset.received === 'number' ? preset.received : 0,
        error: typeof preset.error === 'string' ? preset.error : undefined,
      })
    }
    this.presets = next
    this.updatePresetUi()
    for (const [id, now] of next) {
      const before = previous.get(id)
      if (!before) continue
      const wasActive =
        before.state === 'downloading' || before.state === 'verifying' || before.state === 'cancelling'
      const finished = !before.installed && now.installed && !now.state
      if (finished) {
        const item = this.items.find((entry) => entry.presetId === id)
        if (!item) continue
        // Installing from the details page must not silently change the wallpaper. Only a
        // remembered current preset that was waiting for its download resumes automatically.
        const wanted = this.prefs.current === item.id && this.prefs.isEnabled
        this.notify('「' + item.name + '」已安装')
        if (!this.pending && this.ready(item) && wanted)
          void this.select(item, '已应用「' + item.name + '」')
      } else if (wasActive && now.state === 'error') {
        this.notify(this.presetError(now.error), 'error')
      }
    }
  }
  private async pollPresets(): Promise<void> {
    if (this.polling) return
    this.polling = true
    try {
      while (!this.stopped() && this.hasActivePreset()) {
        await new Promise<void>((resolve) => {
          window.setTimeout(resolve, 500)
        })
        if (this.stopped()) break
        try {
          await this.fetchPresets()
        } catch {
          this.notify('无法更新安装进度，请稍后重试', 'error')
          break
        }
      }
    } finally {
      this.polling = false
    }
  }
  private async installPreset(item: Wallpaper): Promise<void> {
    if (!item.presetId) return
    try {
      const response = await fetch(
        new URL('whale-gallery/presets/' + item.presetId + '/install', document.baseURI).href,
        { method: 'POST', credentials: 'same-origin', cache: 'no-store' },
      )
      if (!response.ok) throw new Error('install ' + String(response.status))
      this.notify('正在安装「' + item.name + '」…', 'info')
      await this.fetchPresets()
      if (this.hasActivePreset()) void this.pollPresets()
    } catch {
      this.notify('无法开始安装，请检查插件服务是否正常', 'error')
    }
  }
  private async cancelPreset(item: Wallpaper): Promise<void> {
    if (!item.presetId) return
    try {
      await fetch(new URL('whale-gallery/presets/' + item.presetId + '/cancel', document.baseURI).href, {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
      })
      await this.fetchPresets()
      if (this.hasActivePreset()) void this.pollPresets()
      this.notify('已取消安装「' + item.name + '」', 'info')
    } catch {
      this.notify('取消安装失败，请重试', 'error')
    }
  }
  private refreshPresetActions(): void {
    const bar = find(this.root, '.preset-bar')
    const item = this.inspected()
    const preset = this.presetOf(item)
    const ready = this.ready(item)
    const install = find(this.root, '#presetInstall', HTMLButtonElement)
    const remove = find(this.root, '#presetRemove', HTMLButtonElement)
    const download = find(this.root, '#downloadWall', HTMLButtonElement)
    const apply = find(this.root, '#applyWall', HTMLButtonElement)
    download.disabled = !ready
    download.title = ready ? '下载到本地' : '请先安装壁纸'
    find(download, 'span').textContent = '下载到本地'
    apply.disabled = !ready
    apply.title = ready ? '应用' : '请先安装壁纸'
    if (!preset || preset.bundled) {
      install.hidden = true
      bar.hidden = true
      return
    }
    install.hidden = false
    bar.hidden = !!this.workspace
    if (this.workspace) return
    const percent = preset.bytes
      ? Math.min(100, Math.max(0, Math.round(((preset.received ?? 0) / preset.bytes) * 100)))
      : 0
    const summary = find(bar, '.preset-summary')
    const label = find(install, 'span')
    install.disabled = false
    remove.hidden = true
    if (preset.state === 'downloading' || preset.state === 'cancelling') {
      const cancelling = preset.state === 'cancelling'
      summary.textContent = cancelling
        ? '正在取消安装…'
        : '正在下载 ' + String(percent) + '% · ' + this.sizeLabel(preset.bytes)
      install.disabled = cancelling
      label.textContent = cancelling ? '取消中…' : '取消安装'
      install.title = cancelling ? '正在取消安装' : '取消安装'
    } else if (preset.state === 'verifying') {
      summary.textContent = '正在校验安装文件…'
      install.disabled = true
      label.textContent = '校验中…'
      install.title = '正在校验 ' + item.name
    } else if (preset.state === 'error') {
      summary.textContent = '安装失败'
      label.textContent = '重试安装'
      install.title = '重新安装 ' + item.name + '（' + this.presetError(preset.error) + '）'
    } else if (preset.installed) {
      summary.textContent = '已安装到本机'
      install.disabled = true
      label.textContent = '已安装'
      install.title = item.name + ' 已安装到本机'
      remove.hidden = false
    } else {
      summary.textContent = (preset.isVideo ? '在线动态壁纸 · ' : '在线壁纸 · ') + this.sizeLabel(preset.bytes)
      label.textContent = '安装壁纸'
      install.title = '安装 ' + item.name + '（' + this.sizeLabel(preset.bytes) + '，需联网下载）'
    }
    install.setAttribute('aria-label', install.title || label.textContent)
    remove.hidden = !preset.installed || !!preset.state
  }
  private updatePresetUi(): void {
    this.refreshPresetActions()
  }
  private readonly search = (): HTMLInputElement => find(this.root, '#searchWall', HTMLInputElement)
  private downloaded(item: Wallpaper): boolean {
    if (item.project) return false
    if (item.collectionKey) return false
    if (this.prefs.downloads.includes(item.id)) return true
    if (item.presetId) {
      const preset = this.presetOf(item)
      return !!preset?.installed && !preset.bundled
    }
    return !item.source
  }
  private visible(tab = this.tab): Wallpaper[] {
    const query = this.search().value.trim().toLowerCase()
    const language = this.prefs.language
    const collection = collections.find((entry) => entry.key === tab)
    if (tab === 'discover' && !query) return []
    const all = [...this.items, ...scenes]
    if (tab === 'related') return relatedTo(this.inspected(), all).filter((item) => matches(item, query, language))
    if (tab === 'latest') {
      return [...new Set([...this.items, ...scenes])]
        .filter((item) => matches(item, query, language))
        .sort((a, b) => (b.downloads ?? 0) - (a.downloads ?? 0))
    }
    const list = all.filter((item) => {
      if (query && !matches(item, query, language)) return false
      if (collection) return matches(item, collection.label, language)
      if (tab === 'discover') return true
      if (tab === 'featured') return highlights.some((entry) => entry.id === item.id)
      if (tab === 'saved') return this.prefs.favorites.includes(item.id)
      if (tab === 'downloaded') return this.downloaded(item)
      if (tab === 'works') return !!item.project
      if (tab === 'synced') return !!item.collectionKey
      if (tab === 'hot') return !!item.category
      return item.category === tab
    })
    if (tab === 'hot') return list.sort((a, b) => (b.downloads ?? 0) - (a.downloads ?? 0))
    if (tab === 'works') return list.sort((a, b) => (b.created ?? 0) - (a.created ?? 0))
    return list
  }
  private navigate(tab: string, clearSearch = false): void {
    if (clearSearch) this.search().value = ''
    this.tab = tab
    if (tab === 'downloaded' || tab === 'works' || tab === 'synced') this.mineTab = tab
    this.preview = undefined
    this.setDetailsOpen(false)
    this.render()
    find(this.root, '.workspace').scrollTop = 0
    find(this.root, '.library .scroll').scrollTop = 0
    find(this.root, '.current-panel').scrollTop = 0
    this.syncBackToTop()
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
    if (this.tab === 'discover' && !this.search().value.trim()) {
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
      if (url.startsWith('blob:')) window.setTimeout(() => { URL.revokeObjectURL(url) }, 60000)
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
    const mine = this.tab === 'downloaded' || this.tab === 'works' || this.tab === 'synced'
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
    find(this.root, '.empty').textContent = items.length
      ? ''
      : this.search().value.trim()
        ? '当前分类中没有匹配的壁纸，试试其他名称或分类。'
        : this.tab === 'saved'
          ? '点击壁纸右上角的心形，收藏喜欢的壁纸。'
          : this.tab === 'works'
            ? '在工作台保存的作品会出现在这里，点击「制作壁纸」开始创作。'
            : this.tab === 'downloaded'
              ? '已下载的动态壁纸和导入的本地文件会出现在这里。'
              : this.tab === 'synced'
                ? '同步的 Wallpaper Engine 壁纸会出现在这里。'
                : this.tab === 'hot' || categoryKeys.has(this.tab)
                  ? '这个分类暂时还没有壁纸。'
                  : '拖入图片或视频，或点击右上角「添加壁纸」。'
    this.paintDiscover()
    this.refresh()
    this.localizer.refresh()
  }
  private paintDiscover(): void {
    const discover = find(this.root, '.discover')
    const catalog = find(this.root, '.catalog')
    const isDiscover = this.tab === 'discover' && !this.search().value.trim()
    discover.hidden = !isDiscover
    find(this.root, '.discover-end').hidden = !isDiscover
    catalog.hidden = isDiscover
    const titles: Record<string, string> = {
      hot: '热门壁纸', saved: '收藏', downloaded: '已下载', works: '我的作品', synced: '已同步壁纸',
      featured: '精选壁纸', latest: '热门壁纸', related: '相关推荐', discover: '搜索结果',
    }
    const group = [...categories, ...collections].find((entry) => entry.key === this.tab)
    find(catalog, '#resultTitle').textContent = group?.label ?? titles[this.tab] ?? '壁纸库'
    const active = this.tab === 'works' || this.tab === 'synced' ? 'downloaded' : group ? 'hot' : this.tab
    for (const nav of this.root.querySelectorAll<HTMLElement>('.vista-nav [data-route]'))
      nav.setAttribute('aria-current', nav.dataset.route === active ? 'page' : 'false')
    if (!isDiscover) return
    for (const card of discover.querySelectorAll<HTMLElement>('.genres button')) {
      find(card, 'small').textContent = String(this.visible(card.dataset.route).length) + '张'
    }
    paintHero(this.root, this.heroIndex)
    paintTiles(find(discover, '.recent'), this.visible('latest'), this.prefs.favorites)
  }
  private syncBackToTop(): void {
    const button = find(this.root, '#backToTop', HTMLButtonElement)
    const library = find(this.root, '.library .scroll')
    const workspace = find(this.root, '.workspace')
    button.hidden = Math.max(library.scrollTop, workspace.scrollTop) < 80
  }
  private setDetailsOpen(open: boolean): void {
    const panel = find(this.root, '.current-panel')
    const active = this.root.activeElement
    if (!open && active instanceof HTMLElement && panel.contains(active)) active.blur()
    this.dialog.classList.toggle('details-open', open)
    panel.inert = !open
    panel.setAttribute('aria-hidden', String(!open))
    if (open) find(this.root, '#closeDetails').focus({ preventScroll: true })
  }
  private previewWallpaper(item: Wallpaper): void {
    this.preview = item
    this.refresh()
    this.setDetailsOpen(true)
    this.syncHeroTimer()
  }
  private closeDetails(): void {
    if (!this.dialog.classList.contains('details-open') && !this.preview) return
    this.preview = undefined
    this.setDetailsOpen(false)
    this.refresh()
  }
  private refresh(): void {
    const item = this.current()
    const preview = this.inspected()
    const ready = this.ready(item)
    const enabled = this.prefs.isEnabled && ready
    const cover = find(this.root, '.cover')
    if (cover.dataset.id !== preview.id) {
      const art = new Image()
      art.alt = ''
      art.src =
        preview.isVideo || !this.ready(preview)
          ? preview.thumbnail
          : (preview.source ?? preview.thumbnail)
      cover.dataset.id = preview.id
      cover.append(art)
      const reveal = (): void => {
        art.onanimationend = null
        art.onerror = null
        if (cover.lastChild !== art) return
        // Keep the revealed node in place. Re-inserting it would restart its CSS animation.
        for (const previous of [...cover.children]) {
          if (previous !== art) previous.remove()
        }
      }
      art.onanimationend = reveal
      art.onerror = reveal
      if (!this.isVisible() || matchMedia('(prefers-reduced-motion: reduce)').matches) reveal()
    }
    find(this.root, '.current-meta h2').textContent = preview.name
    this.dialog.classList.toggle('off', !enabled)
    const format = preview.format ?? (preview.presetId ? (preview.isVideo ? 'MP4' : 'JPG') : preview.isVideo ? '视频' : '图片')
    const bytes = preview.bytes ?? this.presetOf(preview)?.bytes ?? 0
    find(this.root, '#fileType').textContent = format
    find(this.root, '#fileSize').textContent = this.sizeLabel(bytes) || '—'
    const tags = labelsFor(preview).slice(0, 4)
    const quality = preview.width >= 3840 ? '4K' : preview.width >= 1920 ? '高清' : format
    const badges = [quality, preview.isVideo ? '动态' : '静态', ...tags.slice(-2)]
    const chips = (labels: string[]): HTMLElement[] => labels.map((label) => {
      const chip = this.root.ownerDocument.createElement('span')
      chip.textContent = label
      return chip
    })
    find(this.root, '.description').replaceChildren(...chips(tags))
    find(this.root, '.meta-tags').replaceChildren(...chips(badges))
    const resolution = preview.width > 0 && preview.height > 0
    find(this.root, '#stageRes').textContent = resolution
      ? String(preview.width) + ' × ' + String(preview.height)
      : '—'
    const currentFavorite = this.prefs.favorites.includes(preview.id)
    const favoriteButton = find(this.root, '#favCurrent')
    favoriteButton.setAttribute('aria-pressed', String(currentFavorite))
    favoriteButton.setAttribute('aria-label', (currentFavorite ? '取消收藏 ' : '收藏 ') + preview.name)
    find(favoriteButton, 'span').textContent = currentFavorite ? '已收藏' : '收藏'
    favoriteButton.classList.toggle('is-saved', currentFavorite)
    const stageFavorite = find(this.root, '#stageFavorite')
    stageFavorite.setAttribute('aria-pressed', String(currentFavorite))
    stageFavorite.classList.toggle('is-saved', currentFavorite)
    stageFavorite.setAttribute('aria-label', (currentFavorite ? '取消收藏 ' : '收藏 ') + preview.name)
    const related = find(this.root, '.related')
    if (related.dataset.for !== preview.id || related.dataset.saved !== this.prefs.favorites.join(',')) {
      paintTiles(related, relatedTo(preview, [...scenes, ...this.items]).slice(0, 3), this.prefs.favorites)
      related.dataset.for = preview.id
      related.dataset.saved = this.prefs.favorites.join(',')
    }
    for (const card of this.root.querySelectorAll('article')) {
      find(card, '.choose').setAttribute('aria-pressed', String(enabled && card.dataset.id === item.id))
    }
    this.wall.adjust(this.prefs)
    this.appearance.apply(item.id, enabled)
    this.updatePresetUi()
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
    if (!highlights.length) return
    this.heroIndex = (this.heroIndex + 1) % highlights.length
    paintHero(this.root, this.heroIndex)
    this.localizer.refresh()
  }
  private syncHeroTimer(): void {
    clearInterval(this.heroTimer)
    this.heroTimer = 0
    if (
      this.disposed ||
      !this.attached ||
      this.workspace ||
      this.tab !== 'discover' ||
      this.search().value.trim() ||
      this.host.ownerDocument.hidden
    )
      return
    this.heroTimer = window.setInterval(() => {
      if (
        this.disposed ||
        !this.attached ||
        this.workspace ||
        this.tab !== 'discover' ||
        this.search().value.trim() ||
        this.host.ownerDocument.hidden ||
        !this.isVisible()
      )
        return
      this.advanceHero()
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
        const target = this.eventElement(event)?.closest<HTMLElement>(
          'button, summary, [role="button"]',
        )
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
    if (button.dataset.route || button.dataset.tab) {
      this.navigate(button.dataset.route ?? button.dataset.tab ?? this.mineTab, !!button.dataset.route)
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
      this.appearance.remove(item.id)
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
    const size = this.sizeLabel(preset?.bytes ?? 0)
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
      const response = await fetch(
        new URL('whale-gallery/presets/' + item.presetId, document.baseURI).href,
        { method: 'DELETE', credentials: 'same-origin', cache: 'no-store' },
      )
      if (!response.ok) throw new Error('remove ' + String(response.status))
      this.appearance.remove(item.id)
      deleteFrame(item.id)
      this.prefs.downloads = this.prefs.downloads.filter((id) => id !== item.id)
      if (this.preview?.id === item.id) this.preview = undefined
      this.persist()
      await this.fetchPresets()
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
    this.setDetailsOpen(false)
    this.dialog.classList.remove('designing', 'theme-mode')
    this.syncDesigning(false)
    find(this.root, '.lab').replaceChildren()
    find(this.root, '.workspace').scrollTop = 0
    find(this.root, '.library .scroll').scrollTop = 0
    this.syncBackToTop()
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
        this.mineTab = this.tab === 'works' ? 'works' : 'synced'
        this.leave()
        this.render()
        find(this.root, '.workspace').scrollTop = 0
        find(this.root, '.library .scroll').scrollTop = 0
        this.syncBackToTop()
        await this.select(items[0])
      },
    }
    this.preview = undefined
    this.setDetailsOpen(false)
    this.dialog.classList.add('designing')
    this.syncDesigning(mode === 'studio')
    this.syncHeroTimer()
    this.root.querySelector<HTMLVideoElement>('video.wg-window-bg')?.pause()
    this.live()
    find(this.root, '.workspace').scrollTop = 0
    find(this.root, '.library .scroll').scrollTop = 0
    this.syncBackToTop()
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
    const toggleFavorite = (): void => { this.toggleFavorite(this.inspected()) }
    click('favCurrent', toggleFavorite)
    click('stageFavorite', toggleFavorite)
    click('downloadWall', () => { void this.download(this.inspected()) })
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
      find(this.root, '.workspace').scrollTop = 0
      find(this.root, '.library .scroll').scrollTop = 0
      this.syncBackToTop()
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
    click('presetInstall', () => {
      const item = this.inspected()
      const preset = this.presetOf(item)
      if (!preset) return
      if (preset.state === 'downloading') void this.cancelPreset(item)
      else if (!preset.installed && preset.state !== 'verifying' && preset.state !== 'cancelling')
        void this.installPreset(item)
    })
    click('presetRemove', () => {
      const item = this.inspected()
      const preset = this.presetOf(item)
      if (!preset?.installed || preset.bundled || preset.state) return
      this.target = item
      find(this.confirm, 'h3').textContent = '卸载这张壁纸？'
      find(this.confirm, 'p').textContent =
        '“' + item.name + '”将从本机移除（释放 ' + this.sizeLabel(preset.bytes) + '），之后可随时重新安装。'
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
        this.mineTab = 'downloaded'
        this.render()
        find(this.root, '.workspace').scrollTop = 0
        find(this.root, '.library .scroll').scrollTop = 0
        this.syncBackToTop()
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
    if (this.disposed) return
    this.disposed = true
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
    clearTimeout(this.toast)
    this.db?.close()
  }
}

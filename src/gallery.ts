import type { Wallpaper } from './library'
import {
  builtins,
  loadPreferences,
  savePreferences,
  openLibrary,
  readLibrary,
  updateLibrary,
} from './library'
import { Backdrop, inspect } from './media'
import { find, makeCard, template, icon } from './view'
import css from './gallery.css'

import { Preview, framing, deleteFrame } from './frame'
import { studio } from './studio'
import { collect } from './collection'
import { Appearance, customize } from './theme'
import type { NoticeTone, Workspace } from './controls'
import { setStars } from './controls'
import styles from './lab.css'
import stars from './stars.css'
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
  private workspace: AbortController | undefined
  private readonly prefs = loadPreferences()
  private db: IDBDatabase | undefined
  private items = [...builtins]
  private tab = 'all'
  private pending = ''
  private revision = 0
  private timer = 0
  private toast = 0
  private target: Wallpaper | undefined
  private isBusy = false
  private warning = ''
  private disposed = false
  constructor() {
    this.host.id = 'whale-gallery'
    this.root.innerHTML = '<style>' + styles + css + stars + '</style>' + template
    this.dialog = find(this.root, 'dialog', HTMLDialogElement)
    this.confirm = find(this.root, '#confirm', HTMLDialogElement)
    document.body.append(this.host)
    setStars(find(this.root, '.stage .wg-stars'), 36, '#fffbe9', 72, '星芒')
    const ocean = find(this.root, '.ocean', HTMLVideoElement)
    ocean.muted = true
    ocean.onerror = () => {
      this.notify('页面视频加载失败，请检查安装包是否完整', 'error')
    }
    ocean.onloadeddata = () => {
      this.video()
    }
    ocean.src = new URL('whale-gallery/background.mp4', document.baseURI).href
    this.dialog.onpointermove = (e) => {
      const box = this.dialog.getBoundingClientRect()
      const glow = find(this.root, '.bloom')
      glow.style.transform =
        'translate3d(' +
        String(e.clientX - box.left - 145) +
        'px,' +
        String(e.clientY - box.top - 145) +
        'px,0)'
    }
    const observer = new MutationObserver(() => {
      this.video()
    })
    this.lifetime.signal.addEventListener(
      'abort',
      () => {
        observer.disconnect()
      },
      { once: true },
    )
    observer.observe(this.dialog, { attributes: true, attributeFilter: ['open', 'class'] })
    this.bindCinema(ocean)
    this.bindControls()
    this.bindImport()
    this.render()
    void this.initialize()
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
    if (this.lifetime.signal.aborted) return
    this.render()
    if (this.prefs.isEnabled && !this.revision) await this.select(this.current())
  }
  private current(): Wallpaper {
    const item = this.items.find((entry) => entry.id === this.prefs.current) ?? builtins[0]
    if (!item) throw new Error('Empty gallery')
    return item
  }
  private readonly search = (): HTMLInputElement => find(this.root, '#searchWall', HTMLInputElement)
  private visible(tab = this.tab): Wallpaper[] {
    const query = this.search().value.trim().toLowerCase()
    return this.items.filter((item) => {
      if (query && !item.name.toLowerCase().includes(query)) return false
      if (tab === 'works') return !!item.project
      if (tab === 'collected') return !!item.collectionKey
      if (tab === 'saved') return this.prefs.favorites.includes(item.id)
      if (tab === 'local') return !item.source && !item.project && !item.collectionKey
      return true
    })
  }
  private clearNotice(): void {
    clearTimeout(this.toast)
    const status = find(this.root, '[role=status]')
    status.replaceChildren()
    delete status.dataset.tone
  }
  private notify(message: string, tone: NoticeTone = 'success'): void {
    const status = find(this.root, '[role=status]')
    status.dataset.tone = tone
    const mark = document.createElement('span')
    mark.className = 'notice-icon'
    mark.innerHTML = icon(tone === 'error' ? 'close' : tone === 'info' ? 'info' : 'check')
    const text = document.createElement('span')
    text.className = 'notice-text'
    text.textContent = message
    status.replaceChildren(mark, text)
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
        if (!item.source || item.isVideo) {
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
            ? '点击「制作壁纸」，保存的作品会出现在这里。'
            : this.tab === 'collected'
              ? '点击「添加壁纸」，从文件夹或壁纸引擎中添加。'
              : '拖入图片或视频，或点击右上角「添加壁纸」。'
    this.refresh()
  }
  private refresh(): void {
    const item = this.current()
    const enabled = this.prefs.isEnabled
    const cover = find(this.root, '.cover')
    if (cover.dataset.id !== item.id) {
      const art = new Image()
      art.alt = ''
      art.src = item.isVideo ? item.thumbnail : (item.source ?? item.thumbnail)
      cover.dataset.id = item.id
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
      if (
        !this.dialog.open ||
        this.dialog.classList.contains('peeking') ||
        matchMedia('(prefers-reduced-motion: reduce)').matches
      )
        reveal()
    }
    find(this.root, 'h2').textContent = item.name
    find(this.root, '.mode').textContent = this.pending ? '正在载入…' : enabled ? '正在使用' : '已关闭壁纸'
    this.dialog.classList.toggle('off', !enabled)
    const type =
      (item.origin ? item.origin + (item.preset ? ' · ' + item.preset : '') : undefined) ??
      (item.project ? '我的作品' : item.source ? '内置壁纸' : item.isVideo ? '本地视频' : '本地图片')
    find(this.root, '.description').textContent =
      type + '  ·  ' + String(item.width) + ' × ' + String(item.height)
    for (const card of this.root.querySelectorAll('article')) {
      find(card, '.choose').setAttribute('aria-pressed', String(enabled && card.dataset.id === item.id))
    }
    find(this.root, '#enabled', HTMLInputElement).checked = enabled
    find(this.root, 'select', HTMLSelectElement).value = String(this.prefs.interval)
    for (const name of ['visibility', 'blur'] as const) {
      const input = find(this.root, '#' + name, HTMLInputElement)
      input.value = String(this.prefs[name])
      find(input.closest('label') ?? input, 'output').textContent =
        input.value + (name === 'blur' ? ' px' : '%')
    }
    this.wall.adjust(this.prefs)
    find(this.root, '#full').setAttribute('aria-pressed', String(this.prefs.isFull))
    find(this.root, '#chatOnly').setAttribute('aria-pressed', String(!this.prefs.isFull))
    this.appearance.apply(item.id, enabled)
    this.live()
  }
  private bindCinema(node: HTMLVideoElement): void {
    const control = find(this.root, '#movie', HTMLButtonElement)
    const opacity = find(this.root, '#panelOpacity', HTMLInputElement)
    const value = find(this.root, '.cinema output')
    const refresh = (): void => {
      const { panelOpacity } = this.prefs
      const isBackdropPaused = this.prefs.isBackdropPaused || !panelOpacity
      control.innerHTML = icon(isBackdropPaused ? 'play' : 'pause')
      control.title = isBackdropPaused ? '播放页面背景' : '暂停页面背景'
      control.setAttribute('aria-label', control.title)
      control.setAttribute('aria-pressed', String(isBackdropPaused))
      opacity.value = String(panelOpacity)
      value.textContent = String(panelOpacity) + '%'
      node.style.opacity = String(panelOpacity / 100)
      this.video()
    }
    control.onclick = () => {
      this.prefs.isBackdropPaused = !this.prefs.isBackdropPaused
      if (!this.prefs.panelOpacity) {
        this.prefs.panelOpacity = 90
        this.prefs.isBackdropPaused = false
      }
      refresh()
      this.persist()
      this.notify(this.prefs.isBackdropPaused ? '已暂停弹窗背景' : '已播放弹窗背景')
    }
    opacity.oninput = () => {
      this.prefs.panelOpacity = opacity.valueAsNumber
      refresh()
      this.persist()
    }
    opacity.onchange = () => {
      this.notify('弹窗背景可见度已调整为 ' + opacity.value + '%')
    }
    refresh()
  }
  private video(): void {
    const node = find(this.root, '.ocean', HTMLVideoElement)
    if (
      !this.dialog.open ||
      this.dialog.classList.contains('peeking') ||
      document.hidden ||
      !this.prefs.panelOpacity ||
      this.lifetime.signal.aborted
    )
      node.pause()
    else if (this.prefs.isBackdropPaused) {
      node.pause()
      if (!node.readyState && node.preload !== 'auto') {
        node.preload = 'auto'
        node.load()
      }
    } else if (node.paused) void node.play().catch(() => undefined)
  }
  private live(): void {
    this.video()
    if (
      !this.dialog.open ||
      this.workspace ||
      this.dialog.classList.contains('peeking') ||
      document.hidden
    ) {
      this.feature.clear()
      this.hover.clear()
      return
    }
    const item = this.current()
    const container = find(this.root, '.live-cover')
    if (!item.source || item.isVideo) void this.feature.show(container, item, this.db, false)
    else this.feature.clear()
  }
  private async select(item: Wallpaper, notice?: string): Promise<boolean> {
    const revision = ++this.revision
    this.pending = item.id
    find(this.root, '.mode').textContent = '正在载入…'
    try {
      if (!(await this.wall.switchTo(item, this.db)) || this.revision !== revision) return false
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
    const group = this.visible()
    const items = isAutomatic || !group.length ? this.items : group
    const at = items.findIndex((entry) => entry.id === (this.pending || this.prefs.current))
    const skip = step || 1 + Math.floor(Math.random() * (items.length - 1))
    const next = items[at < 0 ? 0 : (at + skip + items.length) % items.length]
    if (next) void this.select(next, isAutomatic ? undefined : '已应用「' + next.name + '」')
  }
  private schedule(): void {
    clearTimeout(this.timer)
    if (!this.prefs.interval || !this.prefs.isEnabled || document.hidden || this.dialog.open) return
    this.timer = window.setTimeout(() => {
      this.move(1, true)
    }, this.prefs.interval * 60000)
  }
  private pause(): void {
    this.revision++
    this.pending = ''
    this.prefs.isEnabled = false
    this.wall.clear()
    this.persist()
    this.refresh()
    this.schedule()
  }
  private dispatchClick(event: MouseEvent): void {
    if (!(event.target instanceof Element)) return
    const button = event.target.closest('button')
    if (!button) return
    if (button.dataset.tab) {
      this.tab = button.dataset.tab
      this.render()
      find(this.root, '.scroll').scrollTop = 0
      return
    }
    const id = button.closest('article')?.dataset.id
    const item = this.items.find((entry) => entry.id === id)
    if (!item) return
    if (button.classList.contains('choose')) {
      const active = this.prefs.current === item.id && this.wall.element.dataset.current === item.id
      void this.select(item, active ? '「' + item.name + '」正在使用' : '已应用「' + item.name + '」')
    }
    if (button.classList.contains('favorite')) {
      const list = this.prefs.favorites
      const saved = list.includes(item.id)
      this.prefs.favorites = saved ? list.filter((entry) => entry !== item.id) : [...list, item.id]
      this.persist()
      this.render()
      this.notify(saved ? '已取消收藏「' + item.name + '」' : '已收藏「' + item.name + '」')
    }
    if (button.classList.contains('delete') && !item.source) {
      this.target = item
      find(this.confirm, 'p').textContent = '“' + item.name + '” 将从本地壁纸库移除，电脑上的源文件会保留。'
      this.confirm.showModal()
    }
  }
  private async remove(): Promise<void> {
    const item = this.target
    this.confirm.close()
    if (!this.db || !item || item.source) return
    try {
      await updateLibrary(this.db, item)
      this.appearance.remove(item.id)
      deleteFrame(item.id)
      if (this.lifetime.signal.aborted) return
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
  private leave(): void {
    this.workspace?.abort()
    this.workspace = undefined
    this.dialog.classList.remove('designing', 'peeking')
    find(this.root, '.lab').replaceChildren()
    find(this.root, '#return').textContent = '返回壁纸库'
    this.refresh()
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
        this.tab = items[0].project ? 'works' : 'collected'
        this.leave()
        this.render()
        find(this.root, '.scroll').scrollTop = 0
        await this.select(items[0])
      },
    }
    this.dialog.classList.add('designing')
    this.live()
    find(this.root, '#return').textContent = '返回界面样式'
    if (mode === 'studio')
      void studio(work).catch(() => {
        if (!ctrl.signal.aborted) {
          this.leave()
          this.notify('工作台打开失败', 'error')
        }
      })
    else if (mode === 'theme') customize(work, this.appearance)
    else if (mode === 'frame') framing(work, this.wall.element)
    else collect(work, mode === 'sync')
    find(root, '#back').onclick = work.back
  }
  private bindControls(): void {
    const signal = this.lifetime.signal
    const click = (id: string, fn: () => void): void => {
      find(this.root, '#' + id).onclick = fn
    }
    click('create', () => {
      this.enter('studio')
    })
    click('openTheme', () => {
      this.enter('theme')
    })
    this.search().oninput = () => {
      this.render()
      find(this.root, '.scroll').scrollTop = 0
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
    for (const id of ['studio', 'theme', 'collect', 'frame', 'sync'])
      click(id, () => {
        this.enter(id)
      })
    for (const menu of this.root.querySelectorAll<HTMLDetailsElement>('details.menu')) {
      menu.addEventListener('click', (event) => {
        if (event.target instanceof Element && event.target.closest('.menu-panel button')) menu.open = false
      })
    }
    for (const summary of this.root.querySelectorAll<HTMLElement>('details.menu > summary'))
      summary.addEventListener('click', () => {
        for (const menu of this.root.querySelectorAll<HTMLDetailsElement>('details.menu'))
          if (menu !== summary.parentElement) menu.open = false
      })
    for (const id of ['full', 'chatOnly'])
      click(id, () => {
        this.prefs.isFull = id === 'full'
        this.refresh()
        this.persist()
        this.notify(id === 'full' ? '已切换为铺满窗口' : '已切换为仅聊天区')
      })
    click('close', () => {
      this.dialog.close()
    })
    click('prev', () => {
      this.move(-1)
    })
    click('next', () => {
      this.move(1)
    })
    click('shuffle', () => {
      this.move(0)
    })
    click('preview', () => {
      this.dialog.classList.add('peeking')
      this.live()
      find(this.root, '#return').focus()
    })
    click('return', () => {
      this.dialog.classList.remove('peeking')
      this.live()
    })
    click('peekPrev', () => {
      this.move(-1)
    })
    click('peekNext', () => {
      this.move(1)
    })
    click('cancel', () => {
      this.confirm.close()
    })
    click('remove', () => {
      void this.remove()
    })
    click('reset', () => {
      this.prefs.visibility = 66
      this.prefs.blur = 0
      this.refresh()
      this.persist()
      this.notify('已恢复默认显示设置')
    })
    const toggle = find(this.root, '#enabled', HTMLInputElement)
    toggle.onchange = () => {
      if (toggle.checked) void this.select(this.current(), '已开启显示壁纸')
      else {
        this.pause()
        this.notify('已关闭显示壁纸')
      }
    }
    const interval = find(this.root, 'select', HTMLSelectElement)
    interval.onchange = () => {
      this.prefs.interval = Number(interval.value)
      this.persist()
      this.schedule()
      this.notify(
        this.prefs.interval ? '已开启轮播：每 ' + String(this.prefs.interval) + ' 分钟' : '已关闭轮播',
      )
    }
    for (const key of ['visibility', 'blur'] as const) {
      const input = find(this.root, '#' + key, HTMLInputElement)
      input.oninput = () => {
        this.prefs[key] = input.valueAsNumber
        this.refresh()
        this.persist()
      }
      input.onchange = () => {
        this.notify(
          key === 'blur' ? '模糊已调整为 ' + input.value + ' px' : '可见度已调整为 ' + input.value + '%',
        )
      }
    }
    this.dialog.onclick = (event) => {
      if (this.workspace) return
      for (const menu of this.root.querySelectorAll<HTMLDetailsElement>('details.menu'))
        if (menu.open && event.target instanceof Node && !menu.contains(event.target)) menu.open = false
      if (event.target === this.dialog) {
        this.dialog.close()
        return
      }
      this.dispatchClick(event)
    }
    this.dialog.onclose = () => {
      if (this.dialog.classList.contains('picking') || this.dialog.open) return
      if (this.workspace) this.leave()
      for (const menu of this.root.querySelectorAll<HTMLDetailsElement>('details.menu')) menu.open = false
      this.clearNotice()
      this.dialog.classList.remove('peeking', 'drag')
      this.live()
      this.schedule()
    }
    this.dialog.oncancel = (event) => {
      if (this.dialog.classList.contains('peeking')) {
        event.preventDefault()
        this.dialog.classList.remove('peeking')
        this.live()
      } else if (this.workspace) {
        event.preventDefault()
        if (!find(this.root, '#back', HTMLButtonElement).disabled && !find(this.root, '.lab').inert)
          this.leave()
      }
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
        this.workspace ||
        this.confirm.open ||
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLSelectElement
      )
        return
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
          if (this.dialog.open) this.dialog.close()
          else this.open()
        }
      },
      { signal },
    )
    document.addEventListener(
      'visibilitychange',
      () => {
        this.live()
        this.schedule()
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
        this.tab = 'local'
        this.render()
        find(this.root, '.scroll').scrollTop = 0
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
  open(): void {
    if (this.dialog.open) return
    this.dialog.showModal()
    this.live()
    this.schedule()
    if (this.warning) this.notify(this.warning, 'info')
  }
  dispose(): void {
    if (this.disposed) return
    this.disposed = true
    this.revision++
    this.workspace?.abort()
    this.lifetime.abort()
    this.video()
    this.hover.clear()
    this.feature.clear()
    this.wall.element.remove()
    this.host.remove()
    clearTimeout(this.timer)
    clearTimeout(this.toast)
    this.db?.close()
  }
}

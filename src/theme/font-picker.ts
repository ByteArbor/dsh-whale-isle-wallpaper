import { fontGroups, fontLabel, fontName, isIgnoredFont, readSystemFonts, recommendedFonts } from './fonts'
import { find } from '../view'

interface FontPickerOptions {
  root: HTMLElement
  signal: AbortSignal
  currentFont: () => string
  onSelect: (font: string) => void
  closeMenu: () => void
}

interface FontPicker {
  isOpen: () => boolean
  close: (refocus?: boolean) => void
}

export function setupFontPicker(options: FontPickerOptions): FontPicker {
  const { root, signal, currentFont, onSelect, closeMenu } = options
  const win = root.ownerDocument.defaultView ?? window
  const scroll = find(root, '#twScroll')
  const editor = find(root, '#twEditor')
  const fontWrap = find(root, '#fontSelectWrap')
  const fontInput = find(root, '#inFont', HTMLInputElement)
  const fontCaret = find(root, '#fontCaret', HTMLButtonElement)
  const fontMenu = find(root, '#fontMenu')
  const fontList = find(root, '#fontList')
  const fontStatus = find(root, '#fontStatus')
  const fontRefresh = find(root, '#fontRefresh', HTMLButtonElement)
  let fontQuery = ''
  let fontActive = 0
  let quietFontFocus = false
  let systemFonts: string[] = []
  let fontsLoading = true

  function visibleInstalledFonts(): string[] {
    return systemFonts.filter((name) => !isIgnoredFont(name))
  }

  function buildFontGroups(): { title: string; fonts: string[] }[] {
    const query = fontQuery.trim().toLowerCase()
    const matches = (font: string): boolean =>
      !query || font.toLowerCase().includes(query) || fontLabel(font).toLowerCase().includes(query)
    const installed = visibleInstalledFonts()
    const groups: { title: string; fonts: string[] }[] = []
    if (installed.length) {
      const byName = new Map(installed.map((name) => [name.toLowerCase(), name]))
      const picks = recommendedFonts
        .map((name) => byName.get(name.toLowerCase()))
        .filter((name): name is string => Boolean(name))
      const used = new Set(picks.map((name) => name.toLowerCase()))
      if (picks.length) groups.push({ title: '推荐字体', fonts: picks })
      groups.push({
        title: picks.length ? '本机字体' : `本机字体 · ${String(installed.length)} 个`,
        fonts: installed.filter((name) => !used.has(name.toLowerCase())),
      })
    } else {
      for (const group of fontGroups) groups.push({ title: group.name, fonts: [...group.fonts] })
    }
    const current = currentFont()
    const shown = new Set(groups.flatMap((group) => group.fonts.map((name) => name.toLowerCase())))
    if (!query && current && !shown.has(current.toLowerCase()))
      groups.unshift({ title: '当前字体', fonts: [current] })
    return groups
      .map((group) => ({ title: group.title, fonts: group.fonts.filter(matches) }))
      .filter((group) => group.fonts.length)
  }

  function fontStatusText(): string {
    if (fontsLoading) return '正在读取本机字体…'
    const count = visibleInstalledFonts().length
    if (count) return `已读取 ${String(count)} 个本机字体`
    return '未读取到本机字体，可使用常用字体或直接输入'
  }

  function renderFontOptions(): void {
    const groups = buildFontGroups()
    const current = currentFont().toLowerCase()
    const total = groups.reduce((sum, group) => sum + group.fonts.length, 0)
    if (fontActive >= total) fontActive = Math.max(0, total - 1)
    const fragment = document.createDocumentFragment()
    let index = 0
    for (const group of groups) {
      const label = document.createElement('div')
      label.className = 'tw-font-group-label'
      label.textContent = group.title
      fragment.append(label)
      for (const font of group.fonts) {
        const option = document.createElement('button')
        option.type = 'button'
        option.className = 'tw-font-option'
        option.dataset.font = font
        option.setAttribute('role', 'option')
        option.setAttribute('aria-selected', String(font.toLowerCase() === current))
        option.title = font
        const name = document.createElement('span')
        name.className = 'tw-font-option-name'
        name.textContent = fontLabel(font)
        const sample = document.createElement('span')
        sample.className = 'tw-font-option-sample'
        sample.textContent = '鲸屿 Aa'
        sample.style.fontFamily = fontName(font)
        option.append(name, sample)
        if (index === fontActive) option.classList.add('is-active')
        index++
        fragment.append(option)
      }
    }
    if (!groups.length) {
      const empty = document.createElement('div')
      empty.className = 'tw-font-empty'
      empty.textContent = '没有找到字体，可直接输入字体名后按 Enter'
      fragment.append(empty)
    }
    fontList.replaceChildren(fragment)
    fontStatus.textContent = fontStatusText()
  }

  function fontOptions(): HTMLButtonElement[] {
    return Array.from(fontList.querySelectorAll<HTMLButtonElement>('.tw-font-option'))
  }

  function setFontActive(index: number): void {
    const options = fontOptions()
    if (!options.length) {
      fontActive = 0
      return
    }
    fontActive = Math.max(0, Math.min(options.length - 1, index))
    options.forEach((option, at) => option.classList.toggle('is-active', at === fontActive))
    const active = options[fontActive]
    if (!active) return
    const top = active.offsetTop
    const bottom = top + active.offsetHeight
    if (top < fontList.scrollTop) fontList.scrollTop = top
    else if (bottom > fontList.scrollTop + fontList.clientHeight)
      fontList.scrollTop = bottom - fontList.clientHeight
  }

  function positionFontMenu(): void {
    if (fontMenu.hidden) return
    const anchor = fontInput.getBoundingClientRect()
    const area = editor.getBoundingClientRect()
    const gap = 6
    const below = area.bottom - anchor.bottom - gap - 8
    const above = anchor.top - area.top - gap - 8
    const flip = below < 210 && above > below
    const maxWidth = Math.max(200, Math.min(340, area.right - anchor.left - 10))
    const width = Math.min(maxWidth, Math.max(250, anchor.width))
    fontMenu.style.width = String(width) + 'px'
    fontMenu.style.left =
      String(Math.max(8, Math.min(area.width - width - 8, anchor.left - area.left))) + 'px'
    fontMenu.style.maxHeight = String(Math.max(140, Math.min(380, flip ? above : below))) + 'px'
    const height = fontMenu.offsetHeight
    fontMenu.style.top =
      String(Math.max(6, (flip ? anchor.top - gap - height : anchor.bottom + gap) - area.top)) + 'px'
  }

  function showFontMenu(reset = false): void {
    if (fontInput.disabled) return
    if (reset) {
      fontQuery = ''
      fontActive = 0
    }
    if (fontMenu.hidden) {
      closeMenu()
      fontMenu.hidden = false
      fontInput.setAttribute('aria-expanded', 'true')
    }
    renderFontOptions()
    positionFontMenu()
  }

  function closeFontMenu(refocus = false): void {
    if (fontMenu.hidden) return
    fontMenu.hidden = true
    fontInput.setAttribute('aria-expanded', 'false')
    // The input doubles as the search field; discarding an unchosen query restores the actual font.
    fontInput.value = currentFont()
    if (refocus) focusFontInput()
  }

  function focusFontInput(): void {
    quietFontFocus = true
    fontInput.focus({ preventScroll: true })
    quietFontFocus = false
  }

  function chooseFont(value: string): void {
    const font = value.trim().slice(0, 60)
    if (!font) {
      closeFontMenu(true)
      return
    }
    onSelect(font)
    closeFontMenu()
    focusFontInput()
    win.requestAnimationFrame(() => {
      if (!fontMenu.hidden || fontInput.disabled) return
      fontInput.select()
    })
  }

  let request = 0
  async function loadFonts(force = false): Promise<void> {
    const id = ++request
    fontsLoading = true
    if (!fontMenu.hidden) fontStatus.textContent = fontStatusText()
    const fonts = await readSystemFonts(force).catch(() => [])
    if (signal.aborted || request !== id) return
    systemFonts = fonts
    fontsLoading = false
    if (!fontMenu.hidden) {
      renderFontOptions()
      positionFontMenu()
    }
  }

  root.addEventListener(
    'pointerdown',
    (event) => {
      const path = event.composedPath()
      if (!path.includes(fontMenu) && !path.includes(fontWrap)) closeFontMenu()
    },
    { signal },
  )
  scroll.addEventListener(
    'scroll',
    () => {
      if (fontMenu.hidden) return
      const anchor = fontInput.getBoundingClientRect()
      const view = scroll.getBoundingClientRect()
      if (anchor.bottom < view.top || anchor.top > view.bottom) closeFontMenu()
      else positionFontMenu()
    },
    { passive: true, signal },
  )
  win.addEventListener(
    'resize',
    () => {
      closeFontMenu()
    },
    { passive: true, signal },
  )
  fontInput.addEventListener('focus', () => {
    if (fontInput.disabled || quietFontFocus) return
    if (fontMenu.hidden) showFontMenu(true)
    fontInput.select()
  })
  fontInput.addEventListener('click', () => {
    if (fontInput.disabled) return
    if (fontMenu.hidden) showFontMenu(true)
    fontInput.select()
  })
  fontInput.addEventListener('input', () => {
    if (fontInput.disabled) return
    fontQuery = fontInput.value.trim()
    fontActive = 0
    if (fontMenu.hidden) showFontMenu()
    else {
      renderFontOptions()
      positionFontMenu()
    }
  })
  fontInput.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !fontMenu.hidden) {
      event.preventDefault()
      event.stopPropagation()
      closeFontMenu(true)
      return
    }
    if (event.key === 'Tab') {
      closeFontMenu()
      return
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (fontMenu.hidden) showFontMenu(true)
      else setFontActive(fontActive + (event.key === 'ArrowDown' ? 1 : -1))
      if (event.key === 'ArrowUp' && !fontMenu.hidden && fontActive === 0)
        setFontActive(fontOptions().length - 1)
      return
    }
    if (event.key === 'Enter' && !fontMenu.hidden) {
      event.preventDefault()
      const options = fontOptions()
      if (options.length) chooseFont(options[Math.min(fontActive, options.length - 1)]?.dataset.font ?? '')
      else {
        const custom = fontInput.value.trim()
        if (custom) chooseFont(custom)
        else closeFontMenu(true)
      }
    }
  })
  fontCaret.addEventListener('click', () => {
    if (fontCaret.disabled) return
    if (!fontMenu.hidden) closeFontMenu(true)
    else {
      focusFontInput()
      showFontMenu(true)
      fontInput.select()
    }
  })
  fontList.addEventListener('click', (event) => {
    if (!(event.target instanceof Element || event.target instanceof win.Element)) return
    const option = event.target.closest<HTMLElement>('.tw-font-option')
    if (!option?.dataset.font) return
    chooseFont(option.dataset.font)
  })
  fontRefresh.addEventListener('click', () => {
    void loadFonts(true)
    focusFontInput()
  })

  void loadFonts()
  return { isOpen: () => !fontMenu.hidden, close: closeFontMenu }
}

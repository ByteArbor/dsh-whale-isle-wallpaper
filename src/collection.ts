import type { Workspace } from './controls'
import { heading } from './controls'
import { find, icon } from './view'
import type { Wallpaper } from './library'
import type { Preset } from './presets'
import { loadPreset, remotePresets, styleFor, applyStyle } from './presets'
import { linkedURL, updateLibrary } from './library'
import { inspectUrl, inspect, maxBytes, supported } from './media'

interface Candidate {
  key: string
  title: string
  kind: string
  thumb: string
  load?: () => Promise<File>
  linked?: string
  scheme?: string
  category?: string
}
function stringProp(obj: unknown, key: string): string {
  if (!obj || typeof obj !== 'object') return ''
  const v: unknown = Reflect.get(obj, key)
  return typeof v === 'string' ? v : typeof v === 'number' ? String(v) : ''
}
const video = /\.(mp4|webm)$/i
async function fromFolder(files: File[], urls: string[]): Promise<Candidate[]> {
  const index = new Map(files.map((f) => [f.webkitRelativePath.toLowerCase(), f]))
  const directories = new Set<string>()
  const rows: Candidate[] = []
  function add(file: File, name: string, isCover = false, preview?: File): void {
    const pic =
      preview && !video.test(preview.name) && supported.test(preview.name)
        ? preview
        : video.test(file.name)
          ? null
          : file
    const url = pic ? URL.createObjectURL(pic) : ''
    if (url) urls.push(url)
    rows.push({
      key: ['folder', file.webkitRelativePath, file.size, file.lastModified].join('|'),
      title: name,
      kind: isCover ? '工程封面' : video.test(file.name) ? '视频' : '图片',
      thumb: url,
      load: () => Promise.resolve(file),
    })
  }
  for (const [path, manifest] of index) {
    if (!path.endsWith('/project.json') || manifest.size > 2 * 1024 * 1024) continue
    const base = path.slice(0, -12)
    try {
      const data: unknown = JSON.parse((await manifest.text()).replace(/^\uFEFF/, ''))
      const entry = (key: string): File | undefined =>
        index.get(base + stringProp(data, key).replaceAll('\\', '/').replace(/^\.\//, '').toLowerCase())
      const media = entry('file')
      const preview = entry('preview') ?? index.get(base + 'preview.jpg') ?? index.get(base + 'preview.gif')
      const name = stringProp(data, 'title') || base.split('/').at(-2) || '壁纸'
      if (media && supported.test(media.name)) add(media, name, false, preview)
      else if (preview && supported.test(preview.name)) add(preview, name, true)
      else continue
      directories.add(base)
    } catch {
      /* A broken manifest falls back to individual media files. */
    }
  }
  for (const [path, file] of index) {
    if (!supported.test(path)) continue
    let dir = path.slice(0, path.lastIndexOf('/') + 1)
    while (dir && !directories.has(dir)) dir = dir.slice(0, dir.lastIndexOf('/', dir.length - 2) + 1)
    if (!dir) add(file, file.name.replace(supported, ''))
  }
  return rows
}
function urlOf(path: string): string {
  if (
    !/^\/wallpaper-engine\/(?:media|scene-video|scene-frame|preview|live-frame|video-preview)\/[\w-]+(?:\?v=[\w.-]+)?$/.test(
      path,
    )
  )
    return ''
  return new URL(path.slice(1), document.baseURI).href
}
async function fromEngine(signal: AbortSignal): Promise<Candidate[]> {
  const inventory = await fetch(new URL('wallpaper-engine/inventory', document.baseURI), {
    signal: AbortSignal.any([signal, AbortSignal.timeout(30000)]),
    redirect: 'error',
    cache: 'no-store',
  })
  if (!inventory.ok) throw new Error()
  const data: unknown = await inventory.json()
  if (!data || typeof data !== 'object' || !('wallpapers' in data) || !Array.isArray(data.wallpapers))
    throw new Error()
  const candidates: Candidate[] = []
  for (const row of data.wallpapers) {
    const get = (key: string): string => stringProp(row, key)
    const title = get('title') || '未命名壁纸'
    const media = ['image', 'video'].includes(get('type')) ? urlOf(get('media')) : urlOf(get('sceneVideo'))
    const thumb = urlOf(get('preview')) || urlOf(get('frameUrl')) || urlOf(get('liveFrame'))
    const url = media || thumb
    if (!url) continue
    const isVideo = !!media && ['scene', 'video'].includes(get('type'))
    const ext = isVideo && get('type') === 'scene' ? 'mp4' : get('mediaExt')
    const kind = media
      ? isVideo
        ? '视频'
        : Number(stringProp(row, 'slideCount')) > 1
          ? '图集首图'
          : '图片'
      : '工程封面'
    candidates.push({
      key: 'engine:' + (get('id') || url) + ':' + kind,
      kind,
      title,
      scheme: get('schemeColor'),
      thumb: thumb || (!isVideo ? media : ''),
      load: async () => {
        const res = await fetch(url, {
          signal: AbortSignal.any([signal, AbortSignal.timeout(120000)]),
          redirect: 'error',
        })
        if (!res.ok || res.status === 204) throw new Error('素材不可用')
        if (Number(res.headers.get('content-length')) > maxBytes) {
          await res.body?.cancel()
          throw new Error('文件超过 200 MB')
        }
        const blob = await res.blob()
        const suffix =
          media && supported.test('.' + ext) ? ext : (blob.type.split('/')[1]?.split(';')[0] ?? 'jpg')
        return new File([blob], title + '.' + suffix, { type: blob.type })
      },
    })
  }
  return candidates
}
async function steam(signal: AbortSignal): Promise<Candidate[]> {
  const res = await fetch(new URL('whale-gallery/inventory', document.baseURI), {
    signal,
    cache: 'no-store',
  })
  const data: unknown = await res.json()
  if (!data || typeof data !== 'object' || !('wallpapers' in data) || !Array.isArray(data.wallpapers))
    return []
  const list: Candidate[] = []
  for (const row of data.wallpapers) {
    const get = (k: string): string => stringProp(row, k)
    const id = get('id')
    if (!linkedURL(id)) continue
    list.push({
      key: 'steam:' + id,
      title: get('title'),
      kind: get('kind'),
      linked: id,
      category: get('category'),
      scheme: get('scheme'),
      thumb: new URL('whale-gallery/preview/' + id, document.baseURI).href,
    })
  }
  return list
}
export function collect(work: Workspace, isSync = false): void {
  const { root, signal, db, items, notify } = work
  root.innerHTML =
    heading(
      isSync ? 'Wallpaper 壁纸同步' : '收录壁纸',
      '<button class="primary" id="addChecked" disabled>收录所选</button>',
    ) +
    `<div class="sources">
 <input type="file" id="directory" webkitdirectory multiple hidden>
 <button id="folder">${icon('box')}<span>选择本地文件夹<small>下载目录、壁纸包解压目录、创意工坊项目</small></span></button>
 <button id="engine">${icon('shuffle')}<span>读取 Wallpaper Engine<small>从本机已启用的 dsh-wallpaper-engine 中选取</small></span></button></div>
 <div class="tools presets"><label>样式预设 <select id="preset"><option value="auto">自动匹配 · 同名预设或项目配色</option><option value="dark">深色玻璃</option><option value="light">浅色玻璃</option><option value="none">沿用通用样式</option></select></label><small>导入后可在「界面样式」中单独调整</small></div>
 <div class="tools"><input id="search" type="search" placeholder="搜索名称或类型"><button class="soft" id="checkAll">全选匹配项</button><span class="spacer"></span><span id="summary"></span></div>
 <div class="results"><p>选择一个来源以查看壁纸。仅在确认收录后保存副本。</p></div>
 <p class="hint">支持图片、MP4 和 WebM，每个文件最大 200 MB。Scene 优先使用内嵌视频，其余 Scene 和网页工程仅收录可用封面。收录后可关闭原插件的背景显示，避免重叠。</p>`
  const directory = find(root, '#directory', HTMLInputElement)
  const search = find(root, '#search', HTMLInputElement)
  const add = find(root, '#addChecked', HTMLButtonElement)
  const results = find(root, '.results')
  const summary = find(root, '#summary')
  const preset = find(root, '#preset', HTMLSelectElement)
  if (isSync) {
    find(root, '.sources').hidden = true
    find(root, '.hint').textContent =
      '本机 Steam 壁纸按原位置播放，请保留原文件。Scene 和网页项目如无可用视频，将使用标明的动态或静态封面。其他来源请从「收录壁纸」添加。'
    add.textContent = '导入所选'
    results.classList.add('steam')
  }
  const urls: string[] = []
  let entries: Candidate[] = []
  const byName = new Map<string, Preset>()
  const normalized = (name: string): string => name.trim().normalize('NFKC').toLowerCase()
  const known = new Set(items.map((i) => i.collectionKey))
  const chosen = new Set<Candidate>()
  const matches = (): Candidate[] =>
    entries.filter((e) =>
      (e.title + ' ' + e.kind + ' ' + (e.category ?? ''))
        .toLowerCase()
        .includes(search.value.trim().toLowerCase()),
    )
  function count(): void {
    summary.textContent = `共 ${String(entries.length)} 项 · 已选 ${String(chosen.size)} 项`
    add.disabled = !chosen.size
  }
  function render(): void {
    const list = matches()
    results.replaceChildren()
    const matching = list.filter((e) => !known.has(e.key))
    find(root, '#checkAll').textContent =
      matching.length && matching.every((e) => chosen.has(e)) ? '取消全选' : '全选匹配项'
    for (const e of list) {
      const row = document.createElement('label')
      row.innerHTML = '<input type="checkbox"><span></span><small></small>'
      const input = find(row, 'input', HTMLInputElement)
      input.disabled = known.has(e.key)
      input.checked = chosen.has(e)
      input.onchange = () => {
        if (input.checked) chosen.add(e)
        else chosen.delete(e)
        count()
        find(root, '#checkAll').textContent = matching.every((e) => chosen.has(e))
          ? '取消全选'
          : '全选匹配项'
      }
      if (e.thumb) {
        const img = new Image()
        img.loading = 'lazy'
        img.alt = ''
        img.src = e.thumb
        img.onerror = () => {
          img.remove()
        }
        input.after(img)
      }
      if (e.linked && e.kind.includes('视频')) {
        const v = document.createElement('video')
        v.loop = true
        v.muted = true
        v.playsInline = true
        row.onpointerenter = () => {
          v.src = linkedURL(e.linked)
          input.after(v)
          void v.play().catch(() => undefined)
        }
        row.onpointerleave = () => {
          v.pause()
          v.removeAttribute('src')
          v.load()
          v.remove()
        }
      }
      find(row, 'span').textContent = e.title
      const note = find(row, 'small')
      note.textContent = input.disabled ? '已收录' : (e.category ? e.category + ' · ' : '') + e.kind
      const auto = preset.value === 'auto' ? byName.get(normalized(e.title)) : undefined
      if (auto && !input.disabled) note.textContent += ' · ' + auto.name
      note.title = note.textContent
      row.title = e.title
      if (e.scheme && /^#[\da-f]{6}$/i.test(e.scheme)) {
        const swatch = document.createElement('i')
        swatch.style.backgroundColor = e.scheme
        swatch.title = '项目配色 ' + e.scheme
        note.prepend(swatch)
      }
      results.append(row)
    }
    if (!list.length)
      results.textContent =
        isSync && !entries.length
          ? '没有识别到本地 Steam 项目，可返回后使用「收录壁纸」选择目录或读取已启用的壁纸引擎。'
          : '没有找到匹配的壁纸'
    count()
  }
  function busy(value: boolean): void {
    for (const el of root.querySelectorAll<HTMLInputElement | HTMLButtonElement>(
      '.sources button,#checkAll,#search,#addChecked,#back,#preset',
    ))
      el.disabled = value
    results.inert = value
  }
  async function load(files?: File[]): Promise<void> {
    busy(true)
    chosen.clear()
    search.value = ''
    results.textContent = '正在读取壁纸清单…'
    try {
      preset.options.length = 4
      byName.clear()
      if (!files) {
        const [rows, presets] = await Promise.all([
          isSync ? steam(signal) : fromEngine(signal),
          remotePresets(signal).catch(() => []),
        ])
        entries = rows
        for (const p of presets) {
          byName.set(normalized(p.name), p)
          preset.add(new Option('壁纸引擎 · ' + p.name, 'we-' + p.id))
        }
      } else entries = await fromFolder(files, urls)
      render()
    } catch {
      entries = []
      results.textContent = isSync
        ? '未能读取本机 Steam 目录。请检查 Steam 安装位置或使用「收录壁纸」。'
        : files
          ? '无法读取文件夹'
          : '未能连接壁纸引擎。请检查 dsh-wallpaper-engine 是否已启用，也可以直接选择下载目录。'
    } finally {
      busy(false)
      count()
    }
  }
  async function save(): Promise<void> {
    busy(true)
    const added: Wallpaper[] = []
    let failure = ''
    const choice = preset.value
    const values = choice.startsWith('we-')
      ? await loadPreset(choice.slice(3), signal).catch(() => null)
      : null
    if (choice.startsWith('we-') && !values) {
      busy(false)
      count()
      notify('该预设暂时不可用，请切换其他预设', 'error')
      return
    }
    let stylesFailed = 0
    for (const entry of chosen) {
      if (signal.aborted) return
      summary.textContent = '正在收录 ' + entry.title
      try {
        const file = await entry.load?.()
        const item = file
          ? await inspect(file, signal)
          : await inspectUrl(linkedURL(entry.linked), entry.kind.includes('视频'), entry.title, signal)
        if (entry.linked) item.linked = entry.linked
        item.name = entry.title
        item.collectionKey = entry.key
        item.origin =
          (entry.category ?? (entry.key.startsWith('engine:') ? '壁纸引擎' : '文件夹')) + ' · ' + entry.kind
        signal.throwIfAborted()
        const auto = choice === 'auto' ? byName.get(normalized(entry.title)) : undefined
        const matched = auto ? await loadPreset(auto.id, signal).catch(() => null) : null
        signal.throwIfAborted()
        const style =
          choice !== 'none' ? await styleFor(item, entry.scheme ?? '', matched ?? values, choice) : ''
        if (style)
          item.preset =
            matched && auto
              ? '壁纸引擎 · ' + auto.name
              : choice === 'auto'
                ? '自动配色'
                : (preset.selectedOptions[0]?.text ?? '自动匹配')
        await updateLibrary(db, item, file, undefined, !!entry.linked)
        if (style)
          try {
            applyStyle(item, style)
          } catch {
            stylesFailed++
          }
        added.push(item)
      } catch (e) {
        failure = e instanceof Error ? e.message : '读取失败'
      }
    }
    busy(false)
    count()
    if (signal.aborted) return
    if (added.length) await work.accept(added)
    notify(
      '已收录 ' +
        String(added.length) +
        ' 项' +
        (stylesFailed ? '，部分样式保存失败' : '') +
        (failure ? '，跳过 ' + String(chosen.size - added.length) + ' 项。' + failure : ''),
      added.length ? (failure || stylesFailed ? 'info' : 'success') : 'error',
    )
  }
  find(root, '#folder').onclick = () => {
    directory.click()
  }
  directory.onchange = () => {
    if (directory.files?.length) void load([...directory.files])
    directory.value = ''
  }
  find(root, '#engine').onclick = () => {
    void load()
  }
  find(root, '#checkAll').onclick = () => {
    const list = matches().filter((e) => !known.has(e.key))
    const shouldClear = list.every((e) => chosen.has(e))
    for (const e of list) {
      if (shouldClear) chosen.delete(e)
      else chosen.add(e)
    }
    render()
  }
  if (isSync) void load()
  preset.onchange = render
  search.oninput = render
  add.onclick = () => {
    void save()
  }
  signal.addEventListener(
    'abort',
    () => {
      urls.forEach((url) => {
        URL.revokeObjectURL(url)
      })
    },
    { once: true },
  )
}

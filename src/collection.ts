import { saveTheme } from './theme/state'
import { isRecord } from './record'
import type { Workspace } from './controls'
import { heading } from './controls'
import { find } from './view'
import type { Wallpaper } from './library'
import type { Preset } from './presets'
import { loadPreset, remotePresets, styleFor } from './presets'
import { linkedURL, updateLibrary } from './library'
import { inspectUrl } from './media'

interface Candidate {
  key: string
  title: string
  kind: string
  thumb: string
  linked?: string
  scheme?: string
  category?: string
}
function stringProp(obj: unknown, key: string): string {
  if (!isRecord(obj)) return ''
  const value = obj[key]
  if (typeof value === 'number') return String(value)
  return typeof value === 'string' ? value : ''
}
async function steam(signal: AbortSignal): Promise<Candidate[]> {
  const res = await fetch(new URL('whale-gallery/inventory', document.baseURI), {
    signal,
    cache: 'no-store',
  })
  const data: unknown = await res.json()
  if (!isRecord(data) || !Array.isArray(data.wallpapers)) return []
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
export function collect(work: Workspace): void {
  const { root, signal, db, items, notify } = work
  root.innerHTML =
    heading('Wallpaper 壁纸同步', '<button class="primary" id="addChecked" disabled>导入所选</button>') +
    `<div class="tools presets"><label>样式预设 <select id="preset"><option value="auto">自动匹配 · 同名预设或项目配色</option><option value="dark">深色玻璃</option><option value="light">浅色玻璃</option><option value="none">沿用通用样式</option></select></label><small>导入后可在「界面样式」中单独调整</small></div>
 <div class="tools"><input id="search" type="search" placeholder="搜索名称或类型"><button class="soft" id="checkAll">全选匹配项</button><span class="spacer"></span><span id="summary"></span></div>
 <div class="results steam"><p>正在读取本机 Steam 中的 Wallpaper Engine 项目…</p></div>
 <p class="hint">本机 Steam 壁纸按原位置播放，请保留原文件。Scene 和网页项目如无可用视频，将使用标明的动态或静态封面。其他图片或视频可通过「导入本地文件」添加。</p>`
  const search = find(root, '#search', HTMLInputElement)
  const add = find(root, '#addChecked', HTMLButtonElement)
  const results = find(root, '.results')
  const summary = find(root, '#summary')
  const preset = find(root, '#preset', HTMLSelectElement)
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
      results.textContent = entries.length
        ? '没有找到匹配的壁纸'
        : '没有识别到本地 Steam 项目。可通过「导入本地文件」添加图片或视频。'
    count()
  }
  function busy(value: boolean): void {
    for (const el of root.querySelectorAll<HTMLInputElement | HTMLButtonElement>(
      '#checkAll,#search,#addChecked,#back,#preset',
    ))
      el.disabled = value
    results.inert = value
  }
  async function load(): Promise<void> {
    busy(true)
    chosen.clear()
    search.value = ''
    results.textContent = '正在读取壁纸清单…'
    try {
      preset.options.length = 4
      byName.clear()
      const [rows, presets] = await Promise.all([steam(signal), remotePresets(signal).catch(() => [])])
      entries = rows
      for (const p of presets) {
        byName.set(normalized(p.name), p)
        preset.add(new Option('壁纸引擎 · ' + p.name, 'we-' + p.id))
      }
      render()
    } catch {
      entries = []
      results.textContent = '未能读取本机 Steam 目录。请检查 Steam 安装位置后重试。'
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
        const item = await inspectUrl(
          linkedURL(entry.linked),
          entry.kind.includes('视频'),
          entry.title,
          signal,
        )
        if (entry.linked) item.linked = entry.linked
        item.name = entry.title
        item.collectionKey = entry.key
        item.origin = (entry.category || '本机') + ' · ' + entry.kind
        signal.throwIfAborted()
        const auto = choice === 'auto' ? byName.get(normalized(entry.title)) : undefined
        const matched = auto ? await loadPreset(auto.id, signal).catch(() => null) : null
        signal.throwIfAborted()
        const style =
          choice === 'none'
            ? undefined
            : await styleFor(item, entry.scheme ?? '', matched ?? values, choice)
        if (style) {
          if (matched && auto) item.preset = '壁纸引擎 · ' + auto.name
          else if (choice === 'auto') item.preset = '自动配色'
          else item.preset = preset.selectedOptions[0]?.text ?? '自动匹配'
        }
        await updateLibrary(db, item, undefined, undefined, true)
        if (style) {
          try {
            saveTheme(item.id, style)
          } catch {
            stylesFailed++
          }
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
  find(root, '#checkAll').onclick = () => {
    const list = matches().filter((e) => !known.has(e.key))
    const shouldClear = list.every((e) => chosen.has(e))
    for (const e of list) {
      if (shouldClear) chosen.delete(e)
      else chosen.add(e)
    }
    render()
  }
  preset.onchange = render
  search.oninput = render
  add.onclick = () => {
    void save()
  }
  void load()
}

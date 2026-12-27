import { find } from '../view'
import { makeLayer } from '../canvas'
import type { Layer } from '../canvas'
import type { Workspace } from '../controls'
import { materials, recentMaterialIds } from '../studioView'
import type { Material } from '../studioView'
import { materialCard } from './cards'
import type { StudioFavorites } from './favorites'

interface MaterialActions {
  add: (layer: Layer) => void
  upload: (file: File, replace: boolean) => Promise<boolean>
  showCanvas: () => void
  language: () => string
}

type LibraryMaterial = Material & { file?: File }

export function setupMaterials(
  work: Workspace,
  favorites: StudioFavorites,
  actions: MaterialActions,
): () => void {
  const { root, signal, notify } = work
  const { add, upload, showCanvas, language } = actions
  let libraryCategory: string = '全部'
  let librarySort = 'latest'
  const materialRecents = [...recentMaterialIds]
  const uploadedMaterials: LibraryMaterial[] = []
  function libraryEntries(): LibraryMaterial[] {
    return [...materials, ...uploadedMaterials]
  }
  function rememberMaterial(id: string): void {
    const at = materialRecents.indexOf(id)
    if (at >= 0) materialRecents.splice(at, 1)
    materialRecents.unshift(id)
    if (materialRecents.length > 5) materialRecents.length = 5
  }
  function bindMaterialCards(host: HTMLElement): void {
    for (const node of host.querySelectorAll<HTMLButtonElement>('[data-material-add]')) {
      const id = node.dataset.materialAdd ?? ''
      node.onclick = () => {
        const entry = libraryEntries().find((row) => row.id === id)
        if (entry) void addMaterial(entry)
      }
    }
    for (const node of host.querySelectorAll<HTMLButtonElement>('[data-material-fav]')) {
      const id = node.dataset.materialFav ?? ''
      node.onclick = () => {
        favorites.toggle(id)
        paintLibrary()
      }
    }
    for (const node of host.querySelectorAll<HTMLButtonElement>('[data-material-save]')) {
      const id = node.dataset.materialSave ?? ''
      node.onclick = () => {
        const entry = libraryEntries().find((row) => row.id === id)
        if (entry) saveMaterial(entry)
      }
    }
  }
  function paintLibrary(): void {
    const entries = libraryEntries()
    find(root, '#studioPageCount').textContent =
      String(entries.length) + (language() === 'en' ? ' items' : ' 张')
    const query = find(root, '#librarySearch', HTMLInputElement).value.trim().toLowerCase()
    const list = entries.filter((entry) => {
      const inCategory = libraryCategory === '全部' || entry.category === libraryCategory
      const inSearch =
        !query || entry.name.toLowerCase().includes(query) || entry.category.toLowerCase().includes(query)
      return inCategory && inSearch
    })
    if (librarySort === 'name') list.sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'))
    const filtered = query !== '' || libraryCategory !== '全部'
    const recommendedHost = find(root, '#libraryRecommended')
    const recentHost = find(root, '#libraryRecent')
    const recommended = (
      filtered ? list : list.filter((entry) => !materialRecents.includes(entry.id))
    ).slice(0, 5)
    const recent = filtered
      ? []
      : materialRecents
          .map((id) => list.find((entry) => entry.id === id))
          .filter((entry): entry is LibraryMaterial => !!entry)
    recommendedHost.innerHTML = (recommended.length ? recommended : list.slice(0, 5))
      .map((entry) => materialCard(entry, favorites.has(entry.id)))
      .join('')
    recentHost.innerHTML = recent.map((entry) => materialCard(entry, favorites.has(entry.id))).join('')
    find(root, '#libraryRecentHeading').hidden = recent.length === 0
    find(root, '#libraryEmpty').hidden = list.length > 0
    bindMaterialCards(recommendedHost)
    bindMaterialCards(recentHost)
  }
  async function addMaterial(entry: LibraryMaterial): Promise<void> {
    try {
      if (entry.gradient) {
        const colors = entry.gradient.match(/#[0-9a-f]{6}/gi) ?? ['#182453', '#a875b7']
        add({
          ...makeLayer('渐变'),
          x: 50,
          y: 50,
          size: 560,
          ink: colors.at(0) ?? '#182453',
          end: colors.at(1) ?? '#a875b7',
          fill: 'linear',
          corner: 12,
          stretch: 100,
        })
      } else {
        if (!entry.src) return
        let file = entry.file
        if (!file) {
          const response = await fetch(entry.src, { signal })
          if (!response.ok) throw new Error('无法载入素材')
          const blob = await response.blob()
          file = new File([blob], entry.name + '.png', { type: blob.type || 'image/png' })
        }
        const added = await upload(file, false)
        if (!added || signal.aborted) return
      }
      rememberMaterial(entry.id)
      showCanvas()
      notify('已添加素材到画布')
    } catch {
      if (!signal.aborted) notify('无法载入素材，请重试', 'error')
    }
  }
  function saveMaterial(entry: Material): void {
    if (!entry.src) {
      notify('该渐变素材可以直接添加到画布', 'info')
      return
    }
    const link = root.ownerDocument.createElement('a')
    link.href = entry.src
    link.download = entry.name
    link.click()
    notify('已下载素材「' + entry.name + '」')
  }
  for (const node of root.querySelectorAll<HTMLButtonElement>('[data-library-category]')) {
    node.onclick = () => {
      libraryCategory = node.dataset.libraryCategory ?? '全部'
      for (const peer of root.querySelectorAll<HTMLButtonElement>('[data-library-category]')) {
        peer.setAttribute('aria-pressed', String(peer === node))
      }
      paintLibrary()
    }
  }
  const librarySearch = find(root, '#librarySearch', HTMLInputElement)
  librarySearch.oninput = () => {
    paintLibrary()
  }
  const librarySortSelect = find(root, '#librarySort', HTMLSelectElement)
  librarySortSelect.onchange = () => {
    librarySort = librarySortSelect.value
    paintLibrary()
  }
  find(root, '#uploadMaterial', HTMLButtonElement).onclick = () => {
    find(root, '#materialUpload', HTMLInputElement).click()
  }
  const materialUpload = find(root, '#materialUpload', HTMLInputElement)
  materialUpload.onchange = () => {
    const chosen = [...(materialUpload.files ?? [])]
    materialUpload.value = ''
    for (const file of chosen) {
      uploadedMaterials.unshift({
        id: 'upload-' + String(Date.now()) + '-' + Math.random().toString(36).slice(2, 7),
        name: file.name.replace(/\.[^.]+$/, '') || '素材',
        category: '全部',
        width: 2560,
        height: 1440,
        src: URL.createObjectURL(file),
        file,
      })
    }
    if (chosen.length) {
      notify('已上传 ' + String(chosen.length) + ' 个素材')
      paintLibrary()
    }
  }

  signal.addEventListener(
    'abort',
    () => {
      for (const entry of uploadedMaterials) {
        if (entry.src) URL.revokeObjectURL(entry.src)
      }
    },
    { once: true },
  )
  return paintLibrary
}

import type { Art, Project } from '../canvas'
import { draw, newArt, makeLayer, photoSize } from '../canvas'
import type { Workspace } from '../controls'
import { linkedURL, readFile, readProject, updateLibrary } from '../library'
import type { Wallpaper } from '../library'
import { inspect } from '../media'
import type { StudioFonts } from '../studioFonts'
import { captureVideo } from './images'
import type { StudioImages } from './images'
import { letterTitle } from '../studioView'

function isProjectData(value: unknown): value is Project {
  return (
    value !== null &&
    typeof value === 'object' &&
    'files' in value &&
    Array.isArray(value.files) &&
    value.files.every((file: unknown) => file instanceof Blob) &&
    'art' in value &&
    value.art !== null &&
    typeof value.art === 'object' &&
    'layers' in value.art &&
    Array.isArray(value.art.layers)
  )
}

function packProject(art: Art, files: Blob[]): Project {
  const project: Project = { art: structuredClone(art), files: [] }
  const usedFiles = new Map<number, number>()

  function remapFile(index: number): number {
    const file = files[index]
    if (!file) return -1
    const existing = usedFiles.get(index)
    if (existing !== undefined) return existing
    const packedIndex = project.files.push(file) - 1
    usedFiles.set(index, packedIndex)
    return packedIndex
  }

  project.art.photo = remapFile(art.photo)
  for (const layer of project.art.layers) layer.file = remapFile(layer.file)
  return project
}

export async function exportPng(art: Art, images: ImageBitmap[], title: string): Promise<File> {
  const canvas = document.createElement('canvas')
  draw(canvas, art, images, true)
  return await new Promise((resolve, reject) => {
    canvas.toBlob((data) => {
      if (data) resolve(new File([data], title + '.png', { type: 'image/png' }))
      else reject(new Error('图片生成失败'))
    })
  })
}

async function restoreProject(work: Workspace, media: StudioImages, fonts: StudioFonts): Promise<Art> {
  const { db, item, signal, notify } = work
  const project = await readProject(db, item.id)
  if (!isProjectData(project)) throw new Error('工程缺失')
  for (const file of project.files) await media.add(file)
  if (project.fonts instanceof Map)
    for (const [name, file] of project.fonts) {
      try {
        await fonts.load(name, file)
      } catch {
        if (!signal.aborted) notify('部分字体载入失败，已使用系统回退字体', 'info')
      }
    }
  const art = {
    ...newArt(),
    ...project.art,
    layers: project.art.layers.map((layer) => ({ ...makeLayer(layer.kind, layer.file), ...layer })),
  }
  // Older projects stored a focal point in the photo's unused margins.
  const photo = media.images[art.photo]
  if (photo && !Object.hasOwn(project.art, 'panX') && 'x' in art && 'y' in art) {
    const [width, height] = photoSize(art, photo)
    art.panX = ((100 - width) * (Number(art.x) - 50)) / 100
    art.panY = ((100 - height) * (Number(art.y) - 50)) / 100
  }
  return art
}

export async function openArt(work: Workspace, media: StudioImages, fonts: StudioFonts): Promise<Art> {
  const { item, signal, db, notify } = work
  if (item.project) return restoreProject(work, media, fonts)

  const art = newArt()
  const source = item.source ?? linkedURL(item.linked)
  if (item.isVideo) {
    notify('正在读取视频首帧…', 'info')
    const frame = await captureVideo(source || (await readFile(db, item.id)), signal)
    art.photo = await media.add(frame)
    notify('已将视频首帧设为静态底图')
    return art
  }

  const photo = source ? await (await fetch(source, { signal })).blob() : await readFile(db, item.id)
  art.photo = await media.add(photo)
  if (item.id === 'deepseek') {
    art.zoom = 112
    art.panX = 5
    art.particles = 0
    art.layers.push(letterTitle())
  }
  return art
}

export async function saveProject(
  work: Workspace,
  art: Art,
  file: File,
  media: StudioImages,
  fonts: StudioFonts,
): Promise<Wallpaper> {
  const entry = await inspect(file, work.signal)
  entry.project = true
  const project = packProject(art, media.files)
  project.fonts = fonts.used(art.layers)
  await updateLibrary(work.db, entry, file, project)
  return entry
}

export function downloadPng(doc: Document, blob: Blob, name: string): void {
  const link = doc.createElement('a')
  const url = URL.createObjectURL(blob)
  link.href = url
  link.download = name
  link.click()
  window.setTimeout(() => {
    URL.revokeObjectURL(url)
  }, 30000)
}

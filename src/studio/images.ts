import { maxBytes } from '../media'

export class StudioImages {
  readonly files: Blob[] = []
  readonly images: ImageBitmap[] = []
  readonly thumbnails: string[] = []

  constructor(private readonly signal: AbortSignal) {
    signal.addEventListener(
      'abort',
      () => {
        this.clear()
      },
      { once: true },
    )
  }

  clear(): void {
    for (const image of this.images) image.close()
    this.images.length = 0
    this.files.length = 0
    this.thumbnails.length = 0
  }

  async add(file: Blob): Promise<number> {
    if (file.size > maxBytes || file.type === 'image/svg+xml') throw new Error('不支持该图片')
    const img = await createImageBitmap(file)
    if (this.signal.aborted) {
      img.close()
      this.signal.throwIfAborted()
    }
    const thumb = document.createElement('canvas')
    thumb.width = 88
    thumb.height = 60
    const scale = Math.max(88 / img.width, 60 / img.height)
    thumb
      .getContext('2d')
      ?.drawImage(
        img,
        (88 - img.width * scale) / 2,
        (60 - img.height * scale) / 2,
        img.width * scale,
        img.height * scale,
      )
    this.thumbnails.push(thumb.toDataURL('image/webp'))
    this.images.push(img)
    return this.files.push(file) - 1
  }
}

export async function captureVideo(file: Blob | string, signal: AbortSignal): Promise<Blob> {
  signal.throwIfAborted()
  const url = typeof file === 'string' ? file : URL.createObjectURL(file)
  const video = document.createElement('video')
  video.muted = true
  video.playsInline = true
  video.preload = 'auto'
  video.src = url
  try {
    await new Promise<void>((resolve, reject) => {
      let timeout = 0
      const cleanup = (): void => {
        clearTimeout(timeout)
        video.removeEventListener('loadeddata', loaded)
        video.removeEventListener('error', failed)
        signal.removeEventListener('abort', cancelled)
      }
      const loaded = (): void => {
        cleanup()
        resolve()
      }
      const failed = (): void => {
        cleanup()
        reject(new Error('视频首帧读取失败'))
      }
      const cancelled = (): void => {
        cleanup()
        reject(new Error('工作台已关闭'))
      }
      timeout = window.setTimeout(failed, 20000)
      video.addEventListener('loadeddata', loaded, { once: true })
      video.addEventListener('error', failed, { once: true })
      signal.addEventListener('abort', cancelled, { once: true })
      video.load()
    })
    signal.throwIfAborted()
    if (!video.videoWidth || !video.videoHeight) throw new Error('视频首帧读取失败')
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('无法读取视频')
    ctx.drawImage(video, 0, 0)
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((data) => {
        if (data) resolve(data)
        else reject(new Error('视频截帧失败'))
      })
    })
  } finally {
    video.pause()
    video.removeAttribute('src')
    video.load()
    if (typeof file !== 'string') URL.revokeObjectURL(url)
  }
}

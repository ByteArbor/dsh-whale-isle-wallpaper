declare module '*.css' {
  const sheet: string
  export default sheet
}
declare const hostReact: {
  createElement: (type: string, props: Record<string, unknown>, ...children: unknown[]) => unknown
}
declare function resolveAsset(path: string): string

interface Window {
  __dshWhaleGalleryCleanup?: () => void
  queryLocalFonts?: () => Promise<{ family?: unknown }[]>
}

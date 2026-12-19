import stars from './stars.css'
import hostStyles from './host.css'
import { Gallery } from './gallery'
interface LaunchProps {
  wide: boolean
  openGallery: () => void
}
interface Client {
  slots: {
    inject: (slot: string, register: () => () => void) => void
    register: (
      config: { name: string; id: string; inject: () => Pick<LaunchProps, 'openGallery'> },
      component: (props: LaunchProps) => unknown,
    ) => () => void
  }
  on: (event: 'dispose', cleanup: () => void) => void
}
function Launcher({ wide, openGallery }: LaunchProps): unknown {
  const create = hostReact.createElement
  return create(
    'button',
    {
      type: 'button',
      className: 'whale-gallery-launch',
      'data-wide': String(wide),
      title: '鲸屿壁纸 · Alt + Shift + W',
      'aria-label': '鲸屿壁纸',
      onClick: openGallery,
    },
    create('img', {
      className: 'whale-gallery-mark',
      src: resolveAsset('whale-logo.png'),
      alt: '',
      'aria-hidden': true,
    }),
    wide ? '鲸屿壁纸' : null,
  )
}
export const inject = ['slots']
const cleanupKey = '__dshWhaleGalleryCleanup'
function cleanupStale(): void {
  for (const wall of Array.from(document.querySelectorAll<HTMLElement>('.whale-gallery-wall'))) {
    // Older builds did not unregister themselves on reload. Neutralise their wall so a stale
    // MutationObserver cannot reattach it above the current instance, then drop it.
    wall.removeAttribute('data-current')
    wall.removeAttribute('data-full')
    wall.className = 'wg-retired'
    wall.hidden = true
    wall.style.display = 'none'
    wall.replaceChildren()
    wall.remove()
  }
  for (const host of Array.from(document.querySelectorAll('#whale-gallery'))) host.remove()
  for (const style of Array.from(document.head.querySelectorAll('style')))
    if (isGalleryStyle(style)) style.remove()
  const token = document.body.style.getPropertyValue('--dsw-specific-sidebar-fill').replace(/\s+/g, '')
  if (token === 'rgba(9,16,28,0.62)' || token === 'rgba(248,249,252,0.66)')
    document.body.style.removeProperty('--dsw-specific-sidebar-fill')
}
function isGalleryStyle(style: HTMLStyleElement): boolean {
  if (style.dataset.wg === 'host' || style.dataset.wg === 'appearance') return true
  if (style.textContent.includes('.whale-gallery-launch')) return true
  const sheet = style.sheet
  if (!sheet) return false
  try {
    return Array.from(sheet.cssRules).some((rule) => rule.cssText.includes('body:has(#whale-gallery)'))
  } catch {
    return false
  }
}
export function apply(ctx: Client): void {
  // A client bundle can be re-evaluated (hot reload or a DSH reconnect) without a matching
  // dispose. Tear down the previous Gallery before registering another one; otherwise several
  // wallpaper layers and dialogs pile up in the same frame.
  const previous: unknown = Reflect.get(window, cleanupKey)
  if (typeof previous === 'function') {
    try {
      Reflect.apply(previous, undefined, [])
    } catch {
      /* The stale instance may already be partially torn down. */
    }
    Reflect.deleteProperty(window, cleanupKey)
  }
  cleanupStale()
  const style = document.createElement('style')
  style.dataset.wg = 'host'
  style.textContent = hostStyles + stars
  document.head.append(style)
  const gallery = new Gallery()
  const cleanup = (): void => {
    gallery.dispose()
    style.remove()
  }
  Reflect.set(window, cleanupKey, cleanup)
  const name = 'sidebar.footer.action'
  ctx.slots.inject(name, () =>
    ctx.slots.register(
      {
        name,
        id: 'whale-gallery',
        inject: () => ({
          openGallery: () => {
            gallery.open()
          },
        }),
      },
      Launcher,
    ),
  )
  ctx.on('dispose', () => {
    const active: unknown = Reflect.get(window, cleanupKey)
    if (active === cleanup) Reflect.deleteProperty(window, cleanupKey)
    cleanup()
  })
}

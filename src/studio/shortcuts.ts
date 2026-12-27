import { find } from '../view'

const shortcuts: Record<string, string> = {
  z: 'undo',
  y: 'redo',
  d: 'copy',
  '+': 'zoomIn',
  '=': 'zoomIn',
  '-': 'zoomOut',
  '0': 'zoomFit',
}
const directions: Record<string, [number, number]> = {
  arrowleft: [-1, 0],
  arrowright: [1, 0],
  arrowup: [0, -1],
  arrowdown: [0, 1],
}

interface CanvasActions {
  escape: () => boolean
  setSpace: (held: boolean) => void
  move: (dx: number, dy: number) => boolean
  remove: () => boolean
}

export function bindShortcuts(root: HTMLElement, signal: AbortSignal, actions: CanvasActions): void {
  const win = root.ownerDocument.defaultView ?? window
  const help = find(root, '#studioHelp', HTMLDialogElement)
  const btn = (id: string): HTMLButtonElement => find(root, '#' + id, HTMLButtonElement)
  btn('hintHelp').onclick = () => {
    btn('shortcuts').click()
  }
  btn('shortcuts').onclick = () => {
    help.showModal()
  }
  btn('closeHelp').onclick = () => {
    help.close()
  }
  root.addEventListener(
    'keydown',
    (event) => {
      if (event.isComposing || help.open) return
      if (event.key === 'Escape' && actions.escape()) {
        event.preventDefault()
        event.stopPropagation()
        return
      }
      const key = event.key.toLowerCase()
      const command = event.ctrlKey || event.metaKey
      if (command && (key === 's' || key === 'e')) {
        event.preventDefault()
        if (!event.repeat) btn(key === 's' ? 'saveArt' : 'export').click()
        return
      }
      const target =
        event.target instanceof Element || event.target instanceof win.Element ? event.target : null
      if (target?.matches('textarea,input,select')) return
      if (command) {
        const action = key === 'z' && event.shiftKey ? 'redo' : shortcuts[key]
        if (key === ';') {
          event.preventDefault()
          find(root, '[data-key=guides]').click()
        } else if (action) {
          event.preventDefault()
          btn(action).click()
        }
        return
      }
      if (key === '?') {
        event.preventDefault()
        help.showModal()
        return
      }
      if (key === ' ' && !target?.matches('button')) {
        event.preventDefault()
        actions.setSpace(true)
        return
      }
      const direction = directions[key]
      if (direction) {
        const step = event.shiftKey ? 10 : 1
        if (actions.move(direction[0] * step, direction[1] * step)) event.preventDefault()
        return
      }
      if ((key === 'delete' || key === 'backspace') && actions.remove()) event.preventDefault()
    },
    { signal },
  )
  root.addEventListener(
    'keyup',
    (event) => {
      if (event.key === ' ') actions.setSpace(false)
    },
    { signal },
  )
  win.addEventListener(
    'blur',
    () => {
      actions.setSpace(false)
    },
    { signal },
  )
}

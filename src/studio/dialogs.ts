import { find } from '../view'

export interface Confirmation {
  title: string
  text: string
  confirm: string
  cancel?: string
  danger?: boolean
  run: () => void
}

export interface StudioDialogs {
  askConfirm: (options: Confirmation) => void
  guardUnsaved: (message: string, run: () => void) => void
}

export function setupStudioDialogs(
  root: HTMLElement,
  language: () => string,
  isDirty: () => boolean,
): StudioDialogs {
  const confirmDialog = find(root, '#studioConfirm', HTMLDialogElement)
  const confirmTitle = find(root, '#studioConfirmTitle')
  const confirmText = find(root, '#studioConfirmText')
  const confirmOk = find(root, '#studioConfirmOk', HTMLButtonElement)
  const confirmCancel = find(root, '#studioConfirmCancel', HTMLButtonElement)
  let confirmAction: (() => void) | undefined
  function askConfirm(options: Confirmation): void {
    confirmAction = options.run
    confirmTitle.textContent = options.title
    confirmText.textContent = options.text
    confirmOk.textContent = options.confirm
    confirmCancel.textContent = options.cancel ?? (language() === 'en' ? 'Cancel' : '取消')
    confirmOk.classList.toggle('is-danger', Boolean(options.danger))
    if (!confirmDialog.open) confirmDialog.showModal()
    confirmCancel.focus()
  }
  function guardUnsaved(message: string, run: () => void): void {
    if (!isDirty()) {
      run()
      return
    }
    askConfirm({
      title: language() === 'en' ? 'Discard unsaved changes?' : '放弃未保存的修改？',
      text: message,
      confirm: language() === 'en' ? 'Discard and continue' : '放弃并继续',
      cancel: language() === 'en' ? 'Keep editing' : '继续编辑',
      danger: true,
      run,
    })
  }
  confirmCancel.onclick = () => {
    confirmDialog.close()
  }
  confirmOk.onclick = () => {
    const run = confirmAction
    confirmAction = undefined
    confirmDialog.close()
    run?.()
  }
  confirmDialog.addEventListener('close', () => {
    confirmAction = undefined
  })
  return { askConfirm, guardUnsaved }
}

import { useEffect, useId, useRef, type ReactNode } from 'react'

type Props = {
  open: boolean
  title: string
  children: ReactNode
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
}

// Built on the native <dialog>: showModal() dims the page, keeps keyboard
// focus inside, and Esc closes it, with no extra library.
export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  onConfirm,
  onCancel,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const pressedOnBackdrop = useRef(false)

  // <dialog> is opened and closed through DOM methods, so keep it in step
  // with the open prop.
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) {
      return
    }
    if (open && !dialog.open) {
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      className="confirm-dialog"
      aria-labelledby={titleId}
      // Esc fires "cancel". Let React state close it, so state and DOM agree.
      onCancel={(event) => {
        event.preventDefault()
        onCancel()
      }}
      // A click on the dimmed backdrop lands on the <dialog> itself. Also check
      // where the press started: pressing on the text and releasing outside
      // (e.g. while selecting text) also gives a click on the <dialog>.
      onMouseDown={(event) => {
        pressedOnBackdrop.current = event.target === event.currentTarget
      }}
      onClick={(event) => {
        if (pressedOnBackdrop.current && event.target === event.currentTarget) {
          onCancel()
        }
      }}
    >
      <div className="confirm-dialog-body">
        <h2 id={titleId}>{title}</h2>
        {children}
        <div className="actions">
          {/* Cancel comes first so it gets focus: the safe choice is the default. */}
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="danger" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  )
}

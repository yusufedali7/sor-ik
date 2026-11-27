import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { IconButton } from './Button'

/**
 * Yerel <dialog> üzerine kurulu modal: odak yakalama, Escape ile kapanma ve
 * arka plan tıklamasıyla kapanma tarayıcıdan gelir.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  variant = 'modal',
}: {
  open: boolean
  onClose(): void
  title: string
  description?: string
  children: ReactNode
  variant?: 'modal' | 'drawer'
}) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (open && !el.open) el.showModal()
    if (!open && el.open) el.close()
  }, [open])

  const shell =
    variant === 'drawer'
      ? 'ml-auto mr-0 h-dvh max-h-dvh w-full max-w-md rounded-none sm:rounded-l-2xl'
      : 'm-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl'

  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-title"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className={`${shell} border border-line bg-card p-0 text-ink shadow-2xl backdrop:bg-navy-950/50 backdrop:backdrop-blur-[2px]`}
    >
      {open && (
        <div className="flex h-full max-h-[inherit] flex-col">
          <header className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
            <div>
              <h2 id="dialog-title" className="text-base font-semibold">{title}</h2>
              {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
            </div>
            <IconButton label="Kapat" onClick={onClose} className="-mr-2 -mt-1">
              <X className="size-4" />
            </IconButton>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
        </div>
      )}
    </dialog>
  )
}

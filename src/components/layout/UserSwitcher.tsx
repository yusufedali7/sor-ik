import { Check, ChevronDown, LogIn } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { useAppState } from '../../state/AppState'
import { Avatar } from '../ui/Avatar'

/** "Kullanıcı olarak giriş yap" seçicisi: demo boyunca çalışanlar arasında geçiş yapılır. */
export function UserSwitcher() {
  const { employees, currentEmployee, setCurrentEmployeeId } = useAppState()
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuId = useId()

  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    rootRef.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus()
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`Giriş yapan kullanıcı: ${currentEmployee.fullName}. Kullanıcı değiştir`}
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2.5 rounded-xl py-1 pl-1 pr-2 transition-colors hover:bg-card-muted"
      >
        <Avatar initials={currentEmployee.initials} seed={currentEmployee.id} />
        <span className="hidden text-left leading-tight sm:block">
          <span className="block text-sm font-semibold text-ink">{currentEmployee.fullName}</span>
          <span className="block text-xs text-muted">{currentEmployee.position}</span>
        </span>
        <ChevronDown className="size-4 text-faint" aria-hidden="true" />
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label="Kullanıcı olarak giriş yap"
          className="fade-up absolute right-0 z-40 mt-2 w-72 overflow-hidden rounded-2xl border border-line bg-card p-1.5 shadow-2xl"
          onKeyDown={(e) => {
            if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
            e.preventDefault()
            const items = [...e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]')]
            const i = items.indexOf(document.activeElement as HTMLButtonElement)
            items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus()
          }}
        >
          <p className="flex items-center gap-1.5 px-2.5 pb-1.5 pt-1 text-xs font-semibold uppercase tracking-wide text-faint">
            <LogIn className="size-3.5" aria-hidden="true" /> Kullanıcı olarak giriş yap
          </p>
          {employees.map((e) => {
            const active = e.id === currentEmployee.id
            return (
              <button
                key={e.id}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => {
                  setCurrentEmployeeId(e.id)
                  setOpen(false)
                  triggerRef.current?.focus()
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-card-muted ${active ? 'bg-brand-soft/60' : ''}`}
              >
                <Avatar initials={e.initials} seed={e.id} size="sm" />
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block truncate text-sm font-medium text-ink">{e.fullName}</span>
                  <span className="block truncate text-xs text-muted">
                    {e.department} · {e.position}
                  </span>
                </span>
                {active && <Check className="size-4 text-brand" aria-hidden="true" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

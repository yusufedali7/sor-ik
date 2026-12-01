import type { LucideIcon } from 'lucide-react'

export function StatTile({ icon: Icon, label, value, hint }: { icon: LucideIcon; label: string; value: string; hint?: string }) {
  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted">
        <Icon className="size-4 text-brand" aria-hidden="true" />
        {label}
      </div>
      <p className="mt-2 font-serif text-[32px] font-semibold leading-none tracking-tight tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  )
}

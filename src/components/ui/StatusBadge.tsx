import { CheckCircle2, Clock3, XCircle } from 'lucide-react'
import { LEAVE_STATUS_LABELS } from '../../lib/leave'
import type { LeaveStatus } from '../../types'

const STYLES: Record<LeaveStatus, { cls: string; Icon: typeof Clock3 }> = {
  onaylandi: { cls: 'bg-ok-soft text-ok', Icon: CheckCircle2 },
  bekliyor: { cls: 'bg-warn-soft text-warn', Icon: Clock3 },
  reddedildi: { cls: 'bg-danger-soft text-danger', Icon: XCircle },
}

/** Durum her zaman ikon + metinle verilir, yalnızca renkle değil. */
export function StatusBadge({ status }: { status: LeaveStatus }) {
  const { cls, Icon } = STYLES[status]
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${cls}`}>
      <Icon className="size-3.5" aria-hidden="true" />
      {LEAVE_STATUS_LABELS[status]}
    </span>
  )
}

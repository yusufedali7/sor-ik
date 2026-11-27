import { CalendarX2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { formatDateTR } from '../../lib/dates'
import { LEAVE_TYPE_LABELS } from '../../lib/leave'
import type { LeaveRecord } from '../../types'
import { EmptyState } from '../ui/EmptyState'
import { StatusBadge } from '../ui/StatusBadge'

const range = (r: LeaveRecord) =>
  r.startDate === r.endDate ? formatDateTR(r.startDate) : `${formatDateTR(r.startDate)} – ${formatDateTR(r.endDate)}`

export function LeaveHistoryTable({ records, emptyAction }: { records: LeaveRecord[]; emptyAction: ReactNode }) {
  const sorted = [...records].sort((a, b) => b.startDate.localeCompare(a.startDate))
  if (sorted.length === 0) {
    return (
      <EmptyState
        compact
        icon={CalendarX2}
        title="Henüz izin kullanmadınız"
        description="Oluşturduğunuz izin talepleri ve geçmiş izinleriniz burada listelenecek."
        action={emptyAction}
      />
    )
  }
  return (
    <>
      {/* Masaüstü: tablo */}
      <table className="hidden w-full text-sm md:table">
        <caption className="sr-only">İzin geçmişi</caption>
        <thead>
          <tr className="border-b border-line text-left text-xs text-muted">
            <th scope="col" className="px-5 py-3 font-medium">Tarih</th>
            <th scope="col" className="px-5 py-3 font-medium">Tür</th>
            <th scope="col" className="px-5 py-3 text-right font-medium">Gün</th>
            <th scope="col" className="px-5 py-3 font-medium">Durum</th>
            <th scope="col" className="px-5 py-3 font-medium">Not</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((r) => (
            <tr key={r.id} className="border-b border-line/70 last:border-0">
              <td className="whitespace-nowrap px-5 py-3 font-medium">{range(r)}</td>
              <td className="px-5 py-3">{LEAVE_TYPE_LABELS[r.type]}</td>
              <td className="px-5 py-3 text-right tabular-nums">{r.days}</td>
              <td className="px-5 py-3"><StatusBadge status={r.status} /></td>
              <td className="max-w-56 truncate px-5 py-3 text-muted" title={r.note}>{r.note ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Mobil: kart listesi */}
      <ul className="divide-y divide-line md:hidden">
        {sorted.map((r) => (
          <li key={r.id} className="flex items-start justify-between gap-3 px-4 py-3">
            <div>
              <p className="text-sm font-semibold">{range(r)}</p>
              <p className="text-xs text-muted">
                {LEAVE_TYPE_LABELS[r.type]} · {r.days} gün{r.note ? ` · ${r.note}` : ''}
              </p>
            </div>
            <StatusBadge status={r.status} />
          </li>
        ))}
      </ul>
    </>
  )
}

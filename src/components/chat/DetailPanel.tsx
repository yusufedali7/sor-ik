import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { ValueAction } from '../../engine'
import { formatDateTR } from '../../lib/dates'
import { LEAVE_TYPE_LABELS, getLeaveBalance } from '../../lib/leave'
import { overtime as allOvertime, TODAY } from '../../mocks'
import { useAppState } from '../../state/AppState'
import { buttonClass } from '../ui/Button'
import { Drawer } from '../ui/Drawer'
import { ProgressBar } from '../ui/ProgressBar'
import { StatusBadge } from '../ui/StatusBadge'

/** Cevaptaki tıklanabilir değerlere ("9 gün", "18 saat") basınca açılan ayrıntı paneli. */
export function DetailPanel({ action, onClose }: { action: ValueAction | null; onClose(): void }) {
  const { currentEmployee, leaveRecords } = useAppState()
  const open = action !== null

  if (action?.type === 'openOvertimeDetail') {
    const months = allOvertime.filter((o) => o.employeeId === currentEmployee.id)
    const total = months.reduce((n, m) => n + m.hours, 0)
    return (
      <Drawer open={open} onClose={onClose} title="Fazla mesai ayrıntısı" description={`${currentEmployee.fullName} · son 3 ay`}>
        <table className="w-full text-sm">
          <caption className="sr-only">Aylık fazla mesai saatleri</caption>
          <thead>
            <tr className="border-b border-line text-left text-xs text-muted">
              <th scope="col" className="py-2 font-medium">Ay</th>
              <th scope="col" className="py-2 text-right font-medium">Saat</th>
              <th scope="col" className="py-2 text-right font-medium">Ödeme</th>
            </tr>
          </thead>
          <tbody>
            {months.map((m) => (
              <tr key={m.month} className="border-b border-line/70">
                <td className="py-2.5 font-medium">{m.label} {m.month.slice(0, 4)}</td>
                <td className="py-2.5 text-right tabular-nums">{m.hours}</td>
                <td className="py-2.5 text-right text-muted">{m.paid ? 'Ödendi' : 'Sonraki bordro'}</td>
              </tr>
            ))}
            <tr>
              <td className="py-2.5 font-semibold">Toplam</td>
              <td className="py-2.5 text-right font-semibold tabular-nums">{total}</td>
              <td />
            </tr>
          </tbody>
        </table>
        <Link to="/dokumanlar/fazla-mesai#ucretlendirme" className={buttonClass('secondary', 'md', 'mt-5 w-full')} onClick={onClose}>
          Fazla Mesai Yönetmeliği <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </Drawer>
    )
  }

  const balance = getLeaveBalance(currentEmployee, leaveRecords, TODAY)
  const records = leaveRecords
    .filter((r) => r.employeeId === currentEmployee.id)
    .sort((a, b) => b.startDate.localeCompare(a.startDate))
    .slice(0, 5)
  const buckets = [
    { key: 'yillik', label: 'Yıllık izin', b: balance.annual, pending: balance.pendingAnnualDays },
    { key: 'mazeret', label: 'Mazeret izni', b: balance.excuse, pending: 0 },
    { key: 'hastalik', label: 'Hastalık izni (raporsuz)', b: balance.sick, pending: 0 },
  ]
  const focus = action?.type === 'openLeaveDetail' ? action.leaveType : 'yillik'

  return (
    <Drawer open={open} onClose={onClose} title="İzin bakiyesi ayrıntısı" description={`${currentEmployee.fullName} · ${balance.year} · kıdem ${balance.yearsOfService} yıl`}>
      <div className="space-y-3">
        {buckets.map(({ key, label, b, pending }) => (
          <section
            key={key}
            className={`rounded-xl border p-4 ${key === focus ? 'border-brand/60 bg-brand-soft/30' : 'border-line'}`}
            aria-label={label}
          >
            <div className="mb-2 flex items-baseline justify-between">
              <h3 className="text-sm font-semibold">{label}</h3>
              <p className="text-sm text-muted">
                <b className="text-lg font-bold text-ink">{b.remaining}</b> / {b.entitled} gün
              </p>
            </div>
            {b.entitled > 0 ? (
              <ProgressBar used={b.used} pending={pending} total={b.entitled} label={label} />
            ) : (
              <p className="text-xs text-muted">Hak oluşma tarihi: {formatDateTR(balance.nextEntitlementDate ?? '')}</p>
            )}
          </section>
        ))}
      </div>

      <h3 className="mb-2 mt-6 text-sm font-semibold">Son kayıtlar</h3>
      {records.length === 0 ? (
        <p className="rounded-xl bg-card-muted px-4 py-3 text-sm text-muted">Henüz izin kaydınız yok.</p>
      ) : (
        <ul className="divide-y divide-line rounded-xl border border-line">
          {records.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
              <div>
                <p className="text-sm font-medium">{formatDateTR(r.startDate)}{r.endDate !== r.startDate && ` – ${formatDateTR(r.endDate)}`}</p>
                <p className="text-xs text-muted">{LEAVE_TYPE_LABELS[r.type]} · {r.days} gün</p>
              </div>
              <StatusBadge status={r.status} />
            </li>
          ))}
        </ul>
      )}
      <Link to="/izinlerim" className={buttonClass('primary', 'md', 'mt-5 w-full')} onClick={onClose}>
        İzinlerim'e git <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </Drawer>
  )
}

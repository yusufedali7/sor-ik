import { CalendarHeart, HeartPulse, Sun } from 'lucide-react'
import { formatDateTR } from '../../lib/dates'
import type { LeaveBalance } from '../../types'
import { ProgressBar } from '../ui/ProgressBar'

export function BalanceCards({ balance }: { balance: LeaveBalance }) {
  const cards = [
    { key: 'yillik', title: 'Yıllık izin', icon: Sun, b: balance.annual, pending: balance.pendingAnnualDays },
    { key: 'mazeret', title: 'Mazeret izni', icon: CalendarHeart, b: balance.excuse, pending: 0 },
    { key: 'hastalik', title: 'Hastalık izni', icon: HeartPulse, b: balance.sick, pending: 0, note: 'Raporsuz, ücretli' },
  ]
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {cards.map(({ key, title, icon: Icon, b, pending, note }) => (
        <section key={key} className="card p-5" aria-labelledby={`bal-${key}`}>
          <div className="mb-3 flex items-center gap-2.5">
            <span className="inline-flex size-9 items-center justify-center rounded-xl bg-brand-soft text-brand-ink">
              <Icon className="size-[18px]" aria-hidden="true" />
            </span>
            <div>
              <h2 id={`bal-${key}`} className="text-sm font-semibold">{title}</h2>
              <p className="text-xs text-muted">{note ?? `${balance.year} yılı`}</p>
            </div>
          </div>
          {b.entitled === 0 ? (
            <>
              <p className="font-serif text-2xl font-semibold tracking-tight">Henüz yok</p>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                1. yılınızı doldurduğunuz <b className="text-ink">{formatDateTR(balance.nextEntitlementDate ?? '')}</b> tarihinde 14 gün
                hak kazanacaksınız.
              </p>
            </>
          ) : (
            <>
              <p className="mb-3 flex items-baseline gap-1.5">
                <span className="font-serif text-[32px] font-semibold leading-none tracking-tight">{b.remaining}</span>
                <span className="text-sm text-muted">/ {b.entitled} gün kaldı</span>
              </p>
              <ProgressBar used={b.used} pending={pending} total={b.entitled} label={title} />
            </>
          )}
        </section>
      ))}
    </div>
  )
}

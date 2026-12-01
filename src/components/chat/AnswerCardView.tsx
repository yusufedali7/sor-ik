import { CalendarDays, CheckCircle2, ListChecks, Timer } from 'lucide-react'
import type { AnswerCard, ValueAction } from '../../engine'
import { formatDateTR } from '../../lib/dates'
import { LEAVE_TYPE_LABELS } from '../../lib/leave'
import type { LeaveBucket, LeaveType } from '../../types'
import { BarChart } from '../ui/BarChart'
import { ProgressBar } from '../ui/ProgressBar'
import { StatusBadge } from '../ui/StatusBadge'

function Shell({ icon: Icon, title, children }: { icon: typeof Timer; title: string; children: React.ReactNode }) {
  return (
    <div className="fade-up mt-3 rounded-xl border border-line bg-card-muted p-4">
      <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted">
        <Icon className="size-4 text-brand" aria-hidden="true" />
        {title}
      </p>
      {children}
    </div>
  )
}

const BUCKET_LABEL: Record<LeaveType, string> = {
  yillik: 'Yıllık izin',
  mazeret: 'Mazeret izni',
  hastalik: 'Hastalık izni',
  ucretsiz: 'Ücretsiz izin',
}

function MiniBucket({ type, bucket, onOpen }: { type: LeaveType; bucket: LeaveBucket; onOpen(): void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="rounded-lg border border-line bg-card px-3 py-2 text-left transition-colors hover:border-brand/50"
    >
      <span className="block text-xs text-muted">{BUCKET_LABEL[type]}</span>
      <span className="text-sm font-semibold text-ink">
        {bucket.remaining} <span className="font-normal text-muted">/ {bucket.entitled} gün</span>
      </span>
    </button>
  )
}

export function AnswerCardView({ card, onValue }: { card: AnswerCard; onValue(a: ValueAction): void }) {
  switch (card.type) {
    case 'leaveBalance': {
      const { balance, focus } = card
      const bucket = focus === 'mazeret' ? balance.excuse : focus === 'hastalik' ? balance.sick : balance.annual
      const pending = focus === 'yillik' ? balance.pendingAnnualDays : 0
      const others = (['yillik', 'mazeret', 'hastalik'] as const).filter((t) => t !== focus)
      const bucketOf = (t: LeaveType) => (t === 'mazeret' ? balance.excuse : t === 'hastalik' ? balance.sick : balance.annual)
      return (
        <Shell icon={CalendarDays} title={`${BUCKET_LABEL[focus]} · ${balance.year}`}>
          {bucket.entitled === 0 ? (
            <p className="text-sm text-muted">
              Yıllık izin hakkınız{' '}
              <b className="font-semibold text-ink">{formatDateTR(balance.nextEntitlementDate ?? '')}</b> tarihinde
              oluşacak (14 gün).
            </p>
          ) : (
            <>
              <p className="mb-2 flex items-baseline gap-1.5">
                <span className="font-serif text-[32px] font-semibold leading-none tracking-tight text-ink">{bucket.remaining}</span>
                <span className="text-sm text-muted">/ {bucket.entitled} gün kaldı</span>
              </p>
              <ProgressBar used={bucket.used} pending={pending} total={bucket.entitled} label={BUCKET_LABEL[focus]} />
            </>
          )}
          <div className="mt-3 grid grid-cols-2 gap-2">
            {others.map((t) => (
              <MiniBucket key={t} type={t} bucket={bucketOf(t)} onOpen={() => onValue({ type: 'openLeaveDetail', leaveType: t })} />
            ))}
          </div>
        </Shell>
      )
    }
    case 'lastLeave': {
      const r = card.record
      return (
        <Shell icon={CalendarDays} title="İzin kaydı">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-ink">
                {r.startDate === r.endDate ? formatDateTR(r.startDate) : `${formatDateTR(r.startDate)} – ${formatDateTR(r.endDate)}`}
              </p>
              <p className="text-xs text-muted">
                {LEAVE_TYPE_LABELS[r.type]} · {r.days} iş günü{r.approverName ? ` · Onaylayan: ${r.approverName}` : ''}
              </p>
            </div>
            <StatusBadge status={r.status} />
          </div>
          {card.pendingCount > 0 && (
            <p className="mt-3 border-t border-line pt-3 text-xs text-muted">
              Onay bekleyen {card.pendingCount} talebiniz var.
            </p>
          )}
        </Shell>
      )
    }
    case 'overtime':
      return (
        <Shell icon={Timer} title={`Fazla mesai · son 3 ay · toplam ${card.totalHours} saat`}>
          <BarChart
            title="Son 3 ayın aylık fazla mesai saatleri"
            unit="saat"
            height={130}
            data={card.months.map((m) => ({ label: m.label, value: m.hours, hint: m.paid ? 'Ödendi' : 'Sonraki bordroda' }))}
          />
          <button
            type="button"
            onClick={() => onValue({ type: 'openOvertimeDetail' })}
            className="mt-2 text-xs font-semibold text-brand hover:underline"
          >
            Aylık ayrıntıyı göster
          </button>
        </Shell>
      )
    case 'checklist':
      return (
        <Shell icon={ListChecks} title={card.title}>
          <ol className="space-y-2">
            {card.items.map((item) => {
              const [day, ...rest] = item.split(':')
              return (
                <li key={item} className="flex gap-2.5 text-sm">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
                  <span>
                    {rest.length ? (
                      <>
                        <b className="font-semibold text-ink">{day}:</b>
                        <span className="text-muted">{rest.join(':')}</span>
                      </>
                    ) : (
                      item
                    )}
                  </span>
                </li>
              )
            })}
          </ol>
        </Shell>
      )
  }
}

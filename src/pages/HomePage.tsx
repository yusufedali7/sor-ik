import {
  ArrowRight,
  ArrowUpRight,
  Banknote,
  BookOpen,
  CalendarClock,
  CalendarPlus,
  Clock,
  Hourglass,
  Laptop,
  Megaphone,
  Receipt,
  SendHorizontal,
  Compass,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AssistantAvatar } from '../components/ui/Avatar'
import { Card } from '../components/ui/Card'
import { formatDateLongTR, formatDateTR, fullYearsBetween, monthNameTR, parseISODate } from '../lib/dates'
import { greeting, homeSummary, upcomingItems } from '../lib/home'
import { overtime, TODAY } from '../mocks'
import { announcements } from '../mocks/announcements'
import { useAppState } from '../state/AppState'

const QUICK_ACTIONS = [
  { to: '/izinlerim?yeni=1', label: 'İzin talebi oluştur', hint: 'Yöneticinin onayına gider', icon: CalendarPlus },
  { to: '/dokumanlar/bordro', label: 'Bordro ve maaş', hint: 'Ödeme günü, avans, kesintiler', icon: Banknote },
  { to: '/dokumanlar/masraf-harcirah', label: 'Masraf ve harcırah', hint: 'Seyahat ve masraf beyanı', icon: Receipt },
  { to: '/dokumanlar/uzaktan-calisma', label: 'Uzaktan çalışma', hint: 'Hibrit model ve koşullar', icon: Laptop },
]

const ASK_SUGGESTIONS = ['Maaşlar ne zaman yatıyor?', 'Uzaktan çalışabilir miyim?', 'İzin nasıl talep ederim?']

function shortDate(iso: string) {
  const d = parseISODate(iso)
  return { day: d.getUTCDate(), month: monthNameTR(d.getUTCMonth()).slice(0, 3) }
}

function SummaryCard({
  to,
  label,
  icon: Icon,
  value,
  unit,
  caption,
  children,
}: {
  to: string
  label: string
  icon: typeof Clock
  value: string
  unit?: string
  caption: string
  children?: React.ReactNode
}) {
  return (
    <Link to={to} className="card group flex flex-col p-4 transition-colors hover:border-gold/60 sm:p-5">
      <span className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
        {label}
        <Icon className="size-4 text-gold-ink" strokeWidth={1.75} aria-hidden="true" />
      </span>
      <span className="mt-3 flex items-baseline gap-1.5">
        <span className="font-serif text-[30px] font-semibold leading-none tracking-tight text-ink sm:text-[34px]">{value}</span>
        {unit && <span className="text-sm text-muted">{unit}</span>}
      </span>
      {children}
      <span className="mt-2 text-xs text-muted">{caption}</span>
    </Link>
  )
}

export default function HomePage() {
  const { currentEmployee: me, leaveRecords } = useAppState()
  const navigate = useNavigate()
  const [question, setQuestion] = useState('')
  const summary = useMemo(() => homeSummary(me, leaveRecords, overtime, TODAY), [me, leaveRecords])
  const upcoming = useMemo(() => upcomingItems(me, leaveRecords, TODAY), [me, leaveRecords])
  const isNewHire = fullYearsBetween(me.hireDate, TODAY) < 1
  const annual = summary.balance.annual
  const payday = shortDate(summary.nextPayday)

  const ask = (q: string) => {
    const text = q.trim()
    if (text) navigate(`/asistan?q=${encodeURIComponent(text)}`)
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 md:px-8 md:py-10">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-ink">{formatDateLongTR(TODAY)}</p>
        <h1 className="mt-2 text-[30px] leading-tight sm:text-[36px]">
          {greeting(new Date().getHours())}, {me.firstName}
        </h1>
        <p className="mt-1 text-sm text-muted">
          {me.position} · {me.department}
        </p>
      </header>

      {isNewHire && (
        <Link
          to="/dokumanlar/oryantasyon#ilk-hafta"
          className="flex items-center gap-4 rounded-xl border border-gold/50 bg-brand-soft px-5 py-4 transition-colors hover:border-gold"
        >
          <Compass className="size-5 shrink-0 text-gold-ink" strokeWidth={1.75} aria-hidden="true" />
          <span className="min-w-0 flex-1">
            <span className="block font-serif text-base font-semibold text-ink">Atlas'a hoş geldiniz</span>
            <span className="block text-sm text-muted">İlk haftanızın gün gün planı Oryantasyon Rehberi'nde.</span>
          </span>
          <ArrowRight className="size-4 shrink-0 text-gold-ink" aria-hidden="true" />
        </Link>
      )}

      <section aria-label="Özet" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {annual.entitled > 0 ? (
          <SummaryCard to="/izinlerim" label="Yıllık izin" icon={CalendarClock} value={String(annual.remaining)} unit={`/ ${annual.entitled} gün`} caption={summary.balance.pendingAnnualDays ? `${summary.balance.pendingAnnualDays} gün onay bekliyor` : 'Kalan bakiye'}>
            <span className="mt-3 block h-1 overflow-hidden rounded-full bg-chart-track" aria-hidden="true">
              <span className="block h-full rounded-full bg-chart-1" style={{ width: `${(annual.used / annual.entitled) * 100}%` }} />
            </span>
          </SummaryCard>
        ) : (
          <SummaryCard to="/izinlerim" label="Yıllık izin" icon={CalendarClock} value="—" caption={`Hak ${formatDateTR(summary.balance.nextEntitlementDate ?? '')} tarihinde`} />
        )}
        <SummaryCard
          to="/dokumanlar/bordro#odeme-gunu"
          label="Sonraki maaş"
          icon={Banknote}
          value={String(payday.day)}
          unit={payday.month}
          caption={summary.daysToPayday === 0 ? 'Bugün' : `${summary.daysToPayday} gün sonra`}
        />
        <SummaryCard
          to="/izinlerim"
          label="Bekleyen talep"
          icon={Hourglass}
          value={String(summary.pendingCount)}
          caption={summary.pendingCount ? 'Yönetici onayında' : 'Bekleyen talep yok'}
        />
        <SummaryCard
          to={`/asistan?q=${encodeURIComponent('Bu ay kaç saat mesai yaptım?')}`}
          label="Bu ay mesai"
          icon={Clock}
          value={String(summary.overtimeThisMonth)}
          unit="saat"
          caption="Sonraki bordroya yansır"
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Sor İK */}
          <Card className="p-5 sm:p-6">
            <div className="flex items-start gap-3.5">
              <AssistantAvatar />
              <div className="min-w-0">
                <h2 className="font-display text-xl text-ink">Sor İK</h2>
                <p className="mt-0.5 text-sm text-muted">
                  İzin, mesai, bordro ve şirket kuralları hakkında sorun; cevaplar İK dokümanlarına dayanır.
                </p>
              </div>
            </div>
            <form
              className="mt-4 flex items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                ask(question)
              }}
            >
              <label htmlFor="home-ask" className="sr-only">Sor İK'ya sorunuzu yazın</label>
              <input
                id="home-ask"
                className="input"
                placeholder="Örneğin: Kalan iznim ne kadar?"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                maxLength={300}
              />
              <button
                type="submit"
                aria-label="Sor"
                disabled={!question.trim()}
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand text-white transition-colors hover:bg-brand-strong disabled:bg-line disabled:text-faint dark:text-navy-950"
              >
                <SendHorizontal className="size-[18px]" aria-hidden="true" />
              </button>
            </form>
            <div className="mt-3 flex flex-wrap gap-2">
              {ASK_SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => ask(s)}
                  className="rounded-full border border-line px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-gold/60 hover:text-ink"
                >
                  {s}
                </button>
              ))}
            </div>
          </Card>

          {/* Duyurular */}
          <Card>
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="flex items-center gap-2 font-display text-lg text-ink">
                <Megaphone className="size-4 text-gold-ink" strokeWidth={1.75} aria-hidden="true" /> Duyurular
              </h2>
              <span className="text-xs text-muted">{announcements.length} duyuru</span>
            </div>
            <ul className="divide-y divide-line">
              {announcements.map((a) => {
                const content = (
                  <>
                    <div className="mb-1 flex items-center gap-2 text-[11px] text-muted">
                      <span className="rounded-full border border-gold/40 px-2 py-0.5 font-semibold uppercase tracking-wider text-gold-ink">{a.category}</span>
                      {formatDateTR(a.date)}
                    </div>
                    <p className="flex items-start gap-1 text-sm font-semibold text-ink">
                      {a.title}
                      {a.link && <ArrowUpRight className="mt-0.5 size-3.5 shrink-0 text-faint" aria-hidden="true" />}
                    </p>
                    <p className="mt-0.5 text-sm leading-relaxed text-muted">{a.body}</p>
                  </>
                )
                return (
                  <li key={a.id}>
                    {a.link ? (
                      <Link to={a.link} className="block px-5 py-4 transition-colors hover:bg-card-muted">{content}</Link>
                    ) : (
                      <div className="px-5 py-4">{content}</div>
                    )}
                  </li>
                )
              })}
            </ul>
          </Card>
        </div>

        <div className="space-y-6">
          {/* Hızlı işlemler */}
          <Card>
            <h2 className="border-b border-line px-5 py-4 font-display text-lg text-ink">Hızlı işlemler</h2>
            <ul className="p-2">
              {QUICK_ACTIONS.map(({ to, label, hint, icon: Icon }) => (
                <li key={to}>
                  <Link to={to} className="group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-card-muted">
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-line text-brand">
                      <Icon className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-ink">{label}</span>
                      <span className="block truncate text-xs text-muted">{hint}</span>
                    </span>
                    <ArrowRight className="size-4 text-faint transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </Card>

          {/* Yaklaşanlar */}
          <Card>
            <h2 className="border-b border-line px-5 py-4 font-display text-lg text-ink">Yaklaşanlar</h2>
            <ol className="space-y-1 p-3">
              {upcoming.map((u) => {
                const d = shortDate(u.date)
                return (
                  <li key={`${u.kind}-${u.date}`} className="flex items-center gap-3 rounded-lg px-2 py-2">
                    <span className="flex w-11 shrink-0 flex-col items-center rounded-lg border border-line py-1 leading-none">
                      <span className="font-serif text-lg font-semibold text-ink">{d.day}</span>
                      <span className="mt-0.5 text-[10px] uppercase tracking-wider text-muted">{d.month}</span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-ink">{u.title}</span>
                      <span className="block text-xs text-muted">
                        {u.kind === 'maas'
                          ? 'Banka hesabınıza'
                          : `${formatDateTR(u.date)}${u.endDate && u.endDate !== u.date ? ` – ${formatDateTR(u.endDate)}` : ''} · ${u.status === 'bekliyor' ? 'Onay bekliyor' : 'Onaylandı'}`}
                      </span>
                    </span>
                  </li>
                )
              })}
            </ol>
            <Link to="/izinlerim" className="flex items-center justify-center gap-1 border-t border-line px-5 py-3 text-sm font-medium text-brand hover:underline">
              <BookOpen className="size-4" strokeWidth={1.75} aria-hidden="true" /> Tüm izinlerim
            </Link>
          </Card>
        </div>
      </div>
    </div>
  )
}

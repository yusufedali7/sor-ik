import { ArrowLeft, FileX, MessagesSquare } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { buttonClass } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { formatDateTR } from '../lib/dates'
import { useAppState } from '../state/AppState'

export default function DocumentView() {
  const { policyId } = useParams()
  const { hash } = useLocation()
  const { engineData } = useAppState()
  const policy = engineData.policies.find((p) => p.id === policyId)
  const [highlighted, setHighlighted] = useState<string | null>(null)

  // Kaynak bağlantısıyla gelindiğinde ilgili bölüme kaydır ve kısa süre vurgula.
  useEffect(() => {
    const id = decodeURIComponent(hash.replace('#', ''))
    if (!id) {
      document.getElementById('main')?.scrollTo({ top: 0 })
      return
    }
    const el = document.getElementById(id)
    if (!el) return
    // Anlık kaydırma: yumuşak kaydırma arka plandaki sekmelerde hiç çalışmayabiliyor; vurgu zaten görsel ipucu veriyor.
    el.scrollIntoView({ block: 'start' })
    el.focus({ preventScroll: true })
    setHighlighted(id)
    const t = setTimeout(() => setHighlighted(null), 2700)
    return () => clearTimeout(t)
  }, [hash, policyId])

  if (!policy) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <div className="card">
          <EmptyState
            icon={FileX}
            title="Doküman bulunamadı"
            description="Bu doküman kaldırılmış ya da bağlantı hatalı olabilir."
            action={
              <Link to="/dokumanlar" className={buttonClass('primary')}>
                Tüm dokümanlar
              </Link>
            }
          />
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 md:px-8 md:py-8">
      <Link to="/dokumanlar" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden="true" /> Tüm dokümanlar
      </Link>

      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <nav aria-label="İçindekiler" className="lg:sticky lg:top-4 lg:self-start">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-faint">İçindekiler</p>
          <ol className="space-y-0.5 border-l border-line">
            {policy.sections.map((s) => (
              <li key={s.id}>
                <Link
                  to={{ hash: s.id }}
                  replace
                  className={`-ml-px block border-l-2 py-1.5 pl-3 text-sm transition-colors ${
                    hash === `#${s.id}` ? 'border-brand font-semibold text-ink' : 'border-transparent text-muted hover:text-ink'
                  }`}
                >
                  {s.heading}
                </Link>
              </li>
            ))}
          </ol>
        </nav>

        <article className="card px-5 py-6 sm:px-8">
          <header className="mb-6 border-b border-line pb-5">
            <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-brand-ink">{policy.category}</span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight">{policy.title}</h1>
            <p className="mt-1 text-sm text-muted">{policy.summary}</p>
            <p className="mt-2 text-xs text-faint">Son güncelleme: {formatDateTR(policy.updatedAt)} · Atlas Teknoloji A.Ş. İnsan Kaynakları</p>
          </header>

          <div className="space-y-2">
            {policy.sections.map((s, i) => (
              <section
                key={s.id}
                id={s.id}
                tabIndex={-1}
                aria-labelledby={`${s.id}-h`}
                className={`scroll-mt-6 rounded-xl px-4 py-4 -mx-4 focus:outline-none ${highlighted === s.id ? 'section-highlight' : ''}`}
              >
                <h2 id={`${s.id}-h`} className="mb-2 text-base font-semibold">
                  <span className="mr-2 text-faint">{i + 1}.</span>
                  {s.heading}
                </h2>
                <p className="whitespace-pre-line text-[15px] leading-7 text-ink/90">{s.body}</p>
              </section>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl bg-card-muted px-4 py-3 text-sm text-muted">
            <MessagesSquare className="size-4 text-brand" aria-hidden="true" />
            Bu dokümanla ilgili sorunuz mu var?
            <Link to="/asistan" className="font-semibold text-brand hover:underline">Sor İK'ya sorun</Link>
          </div>
        </article>
      </div>
    </div>
  )
}

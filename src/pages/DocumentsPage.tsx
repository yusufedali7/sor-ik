import { ChevronRight, FileSearch, Search } from 'lucide-react'
import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { EmptyState } from '../components/ui/EmptyState'
import { formatDateTR } from '../lib/dates'
import { type CategoryFilter, filterPolicies } from '../lib/filterPolicies'
import { useAppState } from '../state/AppState'

const CATEGORIES: CategoryFilter[] = ['Tümü', 'İzin', 'Çalışma Düzeni', 'Finans', 'Oryantasyon', 'Yan Haklar', 'Kurallar']

export default function DocumentsPage() {
  const { engineData } = useAppState()
  // Filtreler URL'de tutulur: geri tuşu ve paylaşılan bağlantılar aynı görünümü açar.
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const category = (CATEGORIES.includes(params.get('kategori') as CategoryFilter) ? params.get('kategori') : 'Tümü') as CategoryFilter

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value && value !== 'Tümü') next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const results = useMemo(
    () => filterPolicies(engineData.policies, { category, query }),
    [engineData.policies, category, query],
  )

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 md:px-8 md:py-8">
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">İK Dokümanları</h1>
        <p className="mt-1 text-sm text-muted">
          Sor İK'nın cevaplarını dayandırdığı politika ve rehberler. Toplam {engineData.policies.length} doküman.
        </p>
      </header>

      <div className="mb-5 space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-faint" aria-hidden="true" />
          <label htmlFor="doc-search" className="sr-only">Dokümanlarda ara</label>
          <input
            id="doc-search"
            type="search"
            className="input pl-10"
            placeholder="Başlık veya içerikte ara… (ör. harcırah, VPN, yemek kartı)"
            value={query}
            onChange={(e) => update('q', e.target.value)}
          />
        </div>
        <div role="group" aria-label="Kategori filtresi" className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => update('kategori', c)}
              className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                category === c
                  ? 'border-brand bg-brand text-white dark:text-navy-950'
                  : 'border-line bg-card text-muted hover:border-brand/50 hover:text-ink'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">{results.length} doküman bulundu</p>

      {results.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={FileSearch}
            title="Eşleşen doküman bulunamadı"
            description="Farklı bir kelime deneyin ya da kategori filtresini kaldırın."
            action={
              <button type="button" className="text-sm font-semibold text-brand hover:underline" onClick={() => setParams({}, { replace: true })}>
                Filtreleri temizle
              </button>
            }
          />
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {results.map((p) => (
            <li key={p.id}>
              <Link
                to={`/dokumanlar/${p.id}`}
                className="card group flex h-full flex-col p-5 transition-all hover:-translate-y-px hover:border-brand/50"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-brand-ink">{p.category}</span>
                  <span className="text-xs text-faint">Güncelleme: {formatDateTR(p.updatedAt)}</span>
                </div>
                <h2 className="text-base font-semibold text-ink">{p.title}</h2>
                <p className="mt-1 flex-1 text-sm leading-relaxed text-muted">{p.summary}</p>
                <p className="mt-3 flex items-center gap-1 text-xs font-semibold text-brand">
                  {p.sections.length} bölüm · Oku
                  <ChevronRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

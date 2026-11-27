import type { CountRow } from '../../mocks/analyticsBase'
import { Card, CardHeader } from '../ui/Card'

/** En çok sorulan sorular: değer uzunluklu yatay çubuklar + sayılar (sıralı liste). */
export function TopQuestions({ rows }: { rows: CountRow[] }) {
  const max = Math.max(1, ...rows.map((r) => r.count))
  return (
    <Card>
      <CardHeader title="En çok sorulan 10 soru" subtitle="Benzer yazımlar birleştirilir" />
      <ol className="space-y-3 px-5 py-4">
        {rows.map((r, i) => (
          <li key={r.question} className="text-sm">
            <div className="mb-1 flex items-baseline justify-between gap-3">
              <span className="min-w-0 truncate">
                <span className="mr-2 inline-block w-4 text-right text-xs text-faint tabular-nums">{i + 1}</span>
                {r.question}
              </span>
              <span className="shrink-0 font-semibold tabular-nums">{r.count}</span>
            </div>
            <div className="ml-6 h-1.5 rounded-full bg-chart-track" aria-hidden="true">
              <div className="h-full rounded-full bg-chart-1" style={{ width: `${(r.count / max) * 100}%` }} />
            </div>
          </li>
        ))}
      </ol>
    </Card>
  )
}

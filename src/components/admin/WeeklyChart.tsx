import { BarChart } from '../ui/BarChart'
import { Card, CardHeader } from '../ui/Card'

export function WeeklyChart({ weeks }: { weeks: Array<{ label: string; count: number; session: number }> }) {
  const sessionTotal = weeks.reduce((n, w) => n + w.session, 0)
  return (
    <Card>
      <CardHeader title="Haftalık soru sayısı" subtitle="Son 8 hafta · hafta başlangıcına göre" />
      <div className="px-5 pb-4 pt-6">
        <BarChart
          title="Son 8 haftanın haftalık soru sayısı"
          unit="soru"
          height={180}
          highlightLabel="bu oturum"
          data={weeks.map((w) => ({ label: w.label, value: w.count, highlight: w.session }))}
        />
        <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-chart-1" aria-hidden="true" /> Tüm sorular
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-chart-2" aria-hidden="true" /> Bu tarayıcıdaki oturum ({sessionTotal})
          </span>
        </div>
      </div>
    </Card>
  )
}

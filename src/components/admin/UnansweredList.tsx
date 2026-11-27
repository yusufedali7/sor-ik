import { HelpCircle, Plus } from 'lucide-react'
import type { CountRow } from '../../mocks/analyticsBase'
import { Button } from '../ui/Button'
import { Card, CardHeader } from '../ui/Card'
import { EmptyState } from '../ui/EmptyState'

export function UnansweredList({ rows, onAddFaq }: { rows: CountRow[]; onAddFaq(question: string): void }) {
  return (
    <Card>
      <CardHeader title="Cevaplanamayan sorular" subtitle="Dokümanlarda karşılığı olmayan sorular · SSS'ye ekleyerek kapatın" />
      {rows.length === 0 ? (
        <EmptyState compact icon={HelpCircle} title="Cevaplanamayan soru yok" />
      ) : (
        <ul className="divide-y divide-line">
          {rows.map((r) => (
            <li key={r.question} className="flex items-center justify-between gap-3 px-5 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{r.question}</p>
                <p className="text-xs text-muted">{r.count} kez soruldu</p>
              </div>
              <Button variant="secondary" size="sm" onClick={() => onAddFaq(r.question)} aria-label={`"${r.question}" sorusunu SSS olarak ekle`}>
                <Plus className="size-3.5" aria-hidden="true" /> SSS olarak ekle
              </Button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

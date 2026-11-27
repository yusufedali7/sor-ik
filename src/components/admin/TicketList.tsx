import { Inbox } from 'lucide-react'
import { employees } from '../../mocks'
import type { Ticket } from '../../types'
import { Card, CardHeader } from '../ui/Card'
import { EmptyState } from '../ui/EmptyState'

export function TicketList({ tickets }: { tickets: Ticket[] }) {
  const nameOf = (id: string) => employees.find((e) => e.id === id)?.fullName ?? '—'
  return (
    <Card className="overflow-hidden">
      <CardHeader title="İK'ya yönlendirilen talepler" subtitle={`${tickets.length} talep · asistanın cevaplayamadığı sorulardan oluşturuldu`} />
      {tickets.length === 0 ? (
        <EmptyState
          compact
          icon={Inbox}
          title="Henüz talep yok"
          description="Asistan bir soruyu cevaplayamadığında çalışanlar buradan İK'ya talep açabilir."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <caption className="sr-only">İK talepleri</caption>
            <thead>
              <tr className="border-b border-line text-left text-xs text-muted">
                <th scope="col" className="px-5 py-3 font-medium">No</th>
                <th scope="col" className="px-5 py-3 font-medium">Soru</th>
                <th scope="col" className="px-5 py-3 font-medium">Kategori</th>
                <th scope="col" className="px-5 py-3 font-medium">Çalışan</th>
                <th scope="col" className="px-5 py-3 font-medium">Durum</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((t) => (
                <tr key={t.id} className="border-b border-line/70 last:border-0">
                  <td className="whitespace-nowrap px-5 py-3 font-mono text-xs font-semibold">{t.number}</td>
                  <td className="max-w-72 px-5 py-3">
                    <p className="truncate font-medium" title={t.question}>{t.question}</p>
                    {t.details && <p className="truncate text-xs text-muted" title={t.details}>{t.details}</p>}
                  </td>
                  <td className="px-5 py-3 text-muted">{t.category}</td>
                  <td className="whitespace-nowrap px-5 py-3">{nameOf(t.employeeId)}</td>
                  <td className="px-5 py-3">
                    <span className="rounded-full bg-warn-soft px-2 py-0.5 text-xs font-semibold text-warn">{t.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}

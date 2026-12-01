import { CheckCircle2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useAppState } from '../../state/AppState'
import type { Ticket } from '../../types'
import { Button } from '../ui/Button'
import { Dialog } from '../ui/Modal'

export const TICKET_CATEGORIES = ['İzin', 'Bordro ve Maaş', 'Yan Haklar', 'Çalışma Düzeni', 'Oryantasyon', 'Diğer']

/** Mock "İK'ya talep oluştur" formu. Gönderilince talep numarası üretilir ve Yönetim panelinde listelenir. */
export function TicketModal({ open, onClose, question }: { open: boolean; onClose(): void; question: string }) {
  const { addTicket } = useAppState()
  const [subject, setSubject] = useState(question)
  const [details, setDetails] = useState('')
  const [category, setCategory] = useState('Diğer')
  const [created, setCreated] = useState<Ticket | null>(null)

  useEffect(() => {
    if (open) {
      setSubject(question)
      setDetails('')
      setCategory('Diğer')
      setCreated(null)
    }
  }, [open, question])

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={created ? 'Talebiniz alındı' : "İK'ya talep oluştur"}
      description={created ? undefined : 'Sorunuz İK ekibine iletilir; size e-posta ile dönüş yapılır (demo).'}
    >
      {created ? (
        <div className="py-2 text-center" role="status">
          <CheckCircle2 className="mx-auto mb-3 size-10 text-ok" aria-hidden="true" />
          <p className="text-sm text-muted">Talep numaranız</p>
          <p className="mt-1 font-serif text-2xl font-semibold tracking-tight text-ink">{created.number}</p>
          <p className="mt-3 text-sm text-muted">İK ekibi genellikle 1 iş günü içinde yanıt verir.</p>
          <Button className="mt-5" onClick={onClose}>
            Tamam
          </Button>
        </div>
      ) : (
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (!subject.trim()) return
            setCreated(addTicket({ question: subject.trim(), details: details.trim(), category }))
          }}
        >
          <div>
            <label className="label" htmlFor="t-subject">Sorunuz</label>
            <input id="t-subject" className="input" value={subject} onChange={(e) => setSubject(e.target.value)} required />
          </div>
          <div>
            <label className="label" htmlFor="t-category">Kategori</label>
            <select id="t-category" className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
              {TICKET_CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="t-details">Ek açıklama <span className="font-normal text-faint">(isteğe bağlı)</span></label>
            <textarea
              id="t-details"
              className="input min-h-24"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="İK ekibinin bilmesi gereken detaylar…"
            />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <Button variant="secondary" onClick={onClose}>Vazgeç</Button>
            <Button type="submit" disabled={!subject.trim()}>Talebi gönder</Button>
          </div>
        </form>
      )}
    </Dialog>
  )
}

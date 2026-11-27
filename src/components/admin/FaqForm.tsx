import { CheckCircle2 } from 'lucide-react'
import { forwardRef, useState } from 'react'
import { useAppState } from '../../state/AppState'
import { Button } from '../ui/Button'
import { Card, CardHeader } from '../ui/Card'

/** Yeni SSS ekleme formu. Eklenen soru motorun arama dizinine anında dahil olur. */
export const FaqForm = forwardRef<HTMLInputElement, { question: string; onQuestionChange(q: string): void }>(
  function FaqForm({ question, onQuestionChange }, ref) {
    const { addFaq, engineData } = useAppState()
    const [answer, setAnswer] = useState('')
    const [keywords, setKeywords] = useState('')
    const [ref_, setRef] = useState('')
    const [done, setDone] = useState(false)

    const canSave = question.trim().length > 3 && answer.trim().length > 3

    return (
      <Card>
        <CardHeader title="Yeni SSS ekle" subtitle="Asistan bu soruyu hemen yanıtlamaya başlar" />
        <form
          className="space-y-4 px-5 py-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (!canSave) return
            const [policyId, sectionId] = ref_ ? ref_.split('#') : []
            addFaq({
              question: question.trim(),
              answer: answer.trim(),
              keywords: keywords.split(',').map((k) => k.trim()).filter(Boolean),
              policyRef: policyId ? { policyId, sectionId } : undefined,
            })
            onQuestionChange('')
            setAnswer('')
            setKeywords('')
            setRef('')
            setDone(true)
          }}
        >
          <div>
            <label className="label" htmlFor="faq-q">Soru</label>
            <input
              id="faq-q"
              ref={ref}
              className="input"
              value={question}
              onChange={(e) => {
                onQuestionChange(e.target.value)
                setDone(false)
              }}
              placeholder="Ör. Otopark kartı nasıl alınır?"
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="faq-a">Cevap</label>
            <textarea
              id="faq-a"
              className="input min-h-24"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Çalışana gösterilecek net cevap"
              required
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="faq-k">Anahtar kelimeler</label>
              <input
                id="faq-k"
                className="input"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                placeholder="otopark, park yeri, araç"
                aria-describedby="faq-k-hint"
              />
              <p id="faq-k-hint" className="mt-1 text-xs text-muted">Virgülle ayırın; eş anlamlılar eşleşmeyi güçlendirir.</p>
            </div>
            <div>
              <label className="label" htmlFor="faq-ref">İlgili doküman bölümü <span className="font-normal text-faint">(isteğe bağlı)</span></label>
              <select id="faq-ref" className="input" value={ref_} onChange={(e) => setRef(e.target.value)}>
                <option value="">Kaynak yok</option>
                {engineData.policies.map((p) => (
                  <optgroup key={p.id} label={p.title}>
                    {p.sections.map((s) => (
                      <option key={s.id} value={`${p.id}#${s.id}`}>{s.heading}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ok" role="status">
              {done && (
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="size-4" aria-hidden="true" /> Soru eklendi; asistan artık bu soruyu yanıtlayabilir.
                </span>
              )}
            </p>
            <Button type="submit" disabled={!canSave}>SSS'ye ekle</Button>
          </div>
        </form>
      </Card>
    )
  },
)

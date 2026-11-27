import { CheckCheck, Inbox, MessagesSquare, RotateCcw, ThumbsUp } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { FaqForm } from '../components/admin/FaqForm'
import { StatTile } from '../components/admin/StatTile'
import { TicketList } from '../components/admin/TicketList'
import { TopQuestions } from '../components/admin/TopQuestions'
import { UnansweredList } from '../components/admin/UnansweredList'
import { WeeklyChart } from '../components/admin/WeeklyChart'
import { Button } from '../components/ui/Button'
import { likeRatio, questionKey, topQuestions, unansweredQuestions, weeklyCounts } from '../lib/analytics'
import { clearAppStorage } from '../lib/storage'
import { TODAY } from '../mocks'
import { baseFeedback, baseQuestionCounts, baseUnanswered, baseWeekly } from '../mocks/analyticsBase'
import { useAppState } from '../state/AppState'

const pct = (n: number) => `%${Math.round(n * 100)}`

export default function AdminPage() {
  const { questionLog, feedback, tickets, faqs } = useAppState()
  const [faqQuestion, setFaqQuestion] = useState('')
  const faqInput = useRef<HTMLInputElement>(null)

  const top = useMemo(() => topQuestions(questionLog, baseQuestionCounts), [questionLog])
  const weeks = useMemo(() => weeklyCounts(questionLog, baseWeekly, TODAY), [questionLog])
  const likes = useMemo(() => likeRatio(feedback, baseFeedback), [feedback])
  // Sonradan SSS olarak eklenmiş sorular "cevaplanamayan" listesinden düşer.
  const unanswered = useMemo(() => {
    const covered = new Set(faqs.filter((f) => f.custom).map((f) => questionKey(f.question)))
    return unansweredQuestions(questionLog, baseUnanswered).filter((r) => !covered.has(questionKey(r.question)))
  }, [questionLog, faqs])

  const totalQuestions = weeks.reduce((n, w) => n + w.count, 0)
  const unansweredTotal = unansweredQuestions(questionLog, baseUnanswered).reduce((n, r) => n + r.count, 0)
  const answerRate = totalQuestions ? 1 - unansweredTotal / totalQuestions : 0
  const customFaqCount = faqs.filter((f) => f.custom).length

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 md:px-8 md:py-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">İK Paneli</h1>
          <p className="mt-1 text-sm text-muted">
            Asistan kullanımı ve kalite metrikleri · örnek veri + bu tarayıcıdaki oturum verisi
            {customFaqCount > 0 && ` · ${customFaqCount} özel SSS`}
          </p>
        </div>
        <Button
          variant="danger"
          size="sm"
          onClick={() => {
            if (confirm('Tüm demo verisi (sohbetler, talepler, geri bildirimler, eklenen SSS ve izin talepleri) silinecek. Emin misiniz?')) {
              clearAppStorage()
              location.reload()
            }
          }}
        >
          <RotateCcw className="size-3.5" aria-hidden="true" /> Demo verisini sıfırla
        </Button>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile icon={MessagesSquare} label="Son 8 hafta" value={totalQuestions.toLocaleString('tr-TR')} hint={`${questionLog.length} tanesi bu oturumda`} />
        <StatTile icon={CheckCheck} label="Cevaplanma" value={pct(answerRate)} hint={`${unansweredTotal} soru İK'ya kaldı`} />
        <StatTile icon={ThumbsUp} label="Beğeni oranı" value={pct(likes.ratio)} hint={`${likes.up} beğeni · ${likes.down} beğenmeme`} />
        <StatTile icon={Inbox} label="Açık talep" value={String(tickets.length)} hint="İK'ya yönlendirilen" />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <WeeklyChart weeks={weeks} />
        </div>
        <div className="lg:col-span-2">
          <UnansweredList
            rows={unanswered}
            onAddFaq={(q) => {
              setFaqQuestion(q)
              faqInput.current?.scrollIntoView({ block: 'center' })
              faqInput.current?.focus()
            }}
          />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <TopQuestions rows={top} />
        <FaqForm ref={faqInput} question={faqQuestion} onQuestionChange={setFaqQuestion} />
      </div>

      <TicketList tickets={tickets} />
    </div>
  )
}

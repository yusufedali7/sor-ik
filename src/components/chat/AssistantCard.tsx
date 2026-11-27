import { AlertTriangle, CalendarPlus, LifeBuoy, RotateCcw } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { AnswerAction, ValueAction } from '../../engine'
import type { ChatMessage } from '../../hooks/useChat'
import { useTypewriter } from '../../hooks/useTypewriter'
import { AssistantAvatar } from '../ui/Avatar'
import { Button, buttonClass } from '../ui/Button'
import { AnswerCardView } from './AnswerCardView'
import { AnswerParts } from './AnswerParts'
import { FeedbackBar } from './FeedbackBar'
import { SourceCard } from './SourceCard'
import { TypingIndicator } from './TypingIndicator'

export function AssistantCard({
  message,
  question,
  onStreamed,
  onRetry,
  onValue,
  onAction,
}: {
  message: ChatMessage
  question: string
  onStreamed(id: string): void
  onRetry(id: string): void
  onValue(a: ValueAction): void
  onAction(a: AnswerAction): void
}) {
  const answer = message.answer
  const total = message.text.length
  const streaming = message.status === 'streaming'
  const shown = useTypewriter(total, streaming, () => onStreamed(message.id))
  const finished = message.status === 'done' || (streaming && shown >= total)

  return (
    <article className="fade-up flex gap-3" aria-label="Sor İK cevabı">
      <AssistantAvatar />
      <div className="min-w-0 flex-1">
        <p className="mb-1 text-xs font-semibold text-muted">Sor İK</p>
        <div className="card px-4 py-3.5 sm:px-5">
          {message.status === 'pending' && <TypingIndicator />}

          {message.status === 'error' && (
            <div role="alert" className="flex flex-wrap items-center gap-3">
              <span className="inline-flex size-8 items-center justify-center rounded-lg bg-danger-soft text-danger">
                <AlertTriangle className="size-4" aria-hidden="true" />
              </span>
              <p className="flex-1 text-sm text-ink">Cevap alınırken bir sorun oluştu. Lütfen tekrar deneyin.</p>
              <Button variant="secondary" size="sm" onClick={() => onRetry(message.id)}>
                <RotateCcw className="size-3.5" aria-hidden="true" /> Tekrar dene
              </Button>
            </div>
          )}

          {answer && (message.status === 'streaming' || message.status === 'done') && (
            <>
              <AnswerParts parts={answer.parts} visibleChars={finished ? total : shown} onValue={onValue} />
              {finished && (
                <>
                  {!answer.answered && (
                    <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-warn-soft px-2.5 py-1 text-xs font-medium text-warn">
                      <AlertTriangle className="size-3.5" aria-hidden="true" /> Dokümanlarda eşleşen bilgi yok
                    </p>
                  )}
                  {answer.card && <AnswerCardView card={answer.card} onValue={onValue} />}
                  {answer.sources.map((s) => (
                    <SourceCard key={`${s.policyId}#${s.sectionId}`} source={s} />
                  ))}
                  <Actions actions={answer.actions} onAction={onAction} />
                  <FeedbackBar messageId={message.id} question={question} copyText={message.text} />
                </>
              )}
            </>
          )}
        </div>
      </div>
    </article>
  )
}

function Actions({ actions, onAction }: { actions: AnswerAction[]; onAction(a: AnswerAction): void }) {
  // "Dokümanı aç" kaynak kartında zaten var; burada yalnızca diğer aksiyonlar gösterilir.
  const visible = actions.filter((a) => a.type !== 'openDocument')
  if (!visible.length) return null
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {visible.map((a) =>
        a.type === 'createTicket' ? (
          <Button key={a.type} onClick={() => onAction(a)}>
            <LifeBuoy className="size-4" aria-hidden="true" /> İK'ya talep oluştur
          </Button>
        ) : (
          <Link key={a.type} to="/izinlerim?yeni=1" className={buttonClass('secondary')}>
            <CalendarPlus className="size-4" aria-hidden="true" /> İzin talebi oluştur
          </Link>
        ),
      )}
    </div>
  )
}

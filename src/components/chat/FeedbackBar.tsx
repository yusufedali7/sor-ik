import { Check, Copy, MessageSquarePlus, ThumbsDown, ThumbsUp } from 'lucide-react'
import { useState } from 'react'
import { nowISO } from '../../lib/clock'
import { useAppState } from '../../state/AppState'
import { Button, IconButton } from '../ui/Button'

/** Beğen / beğenme / kopyala / yorum — hepsi localStorage'a (`sorik.feedback`) kaydedilir. */
export function FeedbackBar({ messageId, question, copyText }: { messageId: string; question: string; copyText: string }) {
  const { feedback, setFeedback } = useAppState()
  const current = feedback[messageId]
  const [copied, setCopied] = useState(false)
  const [commenting, setCommenting] = useState(false)
  const [draft, setDraft] = useState(current?.comment ?? '')

  const save = (patch: Partial<typeof current>) =>
    setFeedback(messageId, { rating: current?.rating ?? null, comment: current?.comment, question, at: nowISO(), ...patch })

  const rate = (r: 'up' | 'down') => save({ rating: current?.rating === r ? null : r })

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(copyText)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="mt-3 border-t border-line pt-2">
      <div className="flex items-center gap-0.5">
        <IconButton
          label="Faydalı"
          aria-pressed={current?.rating === 'up'}
          onClick={() => rate('up')}
          className={current?.rating === 'up' ? 'text-brand' : ''}
        >
          <ThumbsUp className="size-4" fill={current?.rating === 'up' ? 'currentColor' : 'none'} />
        </IconButton>
        <IconButton
          label="Faydalı değil"
          aria-pressed={current?.rating === 'down'}
          onClick={() => rate('down')}
          className={current?.rating === 'down' ? 'text-danger' : ''}
        >
          <ThumbsDown className="size-4" fill={current?.rating === 'down' ? 'currentColor' : 'none'} />
        </IconButton>
        <IconButton label={copied ? 'Kopyalandı' : 'Cevabı kopyala'} onClick={copy}>
          {copied ? <Check className="size-4 text-ok" /> : <Copy className="size-4" />}
        </IconButton>
        <IconButton
          label="Yorum bırak"
          aria-expanded={commenting}
          onClick={() => setCommenting((c) => !c)}
          className={current?.comment ? 'text-brand' : ''}
        >
          <MessageSquarePlus className="size-4" />
        </IconButton>
        <span className="ml-auto text-xs text-faint" aria-live="polite">
          {copied ? 'Kopyalandı' : current?.rating ? 'Geri bildiriminiz için teşekkürler' : ''}
        </span>
      </div>

      {commenting && (
        <form
          className="fade-up mt-2 flex flex-col gap-2 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault()
            save({ comment: draft.trim() || undefined })
            setCommenting(false)
          }}
        >
          <label className="sr-only" htmlFor={`c-${messageId}`}>Yorumunuz</label>
          <input
            id={`c-${messageId}`}
            className="input"
            placeholder="Bu cevap hakkında ne düşünüyorsunuz?"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            autoFocus
          />
          <Button type="submit" size="md" className="shrink-0">Kaydet</Button>
        </form>
      )}
      {!commenting && current?.comment && (
        <p className="mt-1.5 rounded-lg bg-card-muted px-3 py-2 text-xs text-muted">
          <span className="font-semibold text-ink">Yorumunuz:</span> {current.comment}
        </p>
      )}
    </div>
  )
}

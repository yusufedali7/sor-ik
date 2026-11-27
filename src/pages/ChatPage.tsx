import { BrainCircuit, History, SquarePen } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { AssistantCard } from '../components/chat/AssistantCard'
import { ChatHistoryDrawer } from '../components/chat/ChatHistoryDrawer'
import { ChatInput } from '../components/chat/ChatInput'
import { DetailPanel } from '../components/chat/DetailPanel'
import { SuggestionChips } from '../components/chat/SuggestionChips'
import { TicketModal } from '../components/chat/TicketModal'
import { UserBubble } from '../components/chat/UserBubble'
import { AssistantAvatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { type AnswerAction, MAX_TURNS, MockAnswerProvider, type ValueAction } from '../engine'
import { useChat } from '../hooks/useChat'
import { useAppState } from '../state/AppState'

// Tek bir sağlayıcı örneği. Gerçek LLM'e geçerken yalnızca bu satır değişir.
const provider = new MockAnswerProvider()

export default function ChatPage() {
  const { currentEmployee } = useAppState()
  const chat = useChat(provider)
  const { conversation } = chat
  const [historyOpen, setHistoryOpen] = useState(false)
  const [detail, setDetail] = useState<ValueAction | null>(null)
  const [ticketFor, setTicketFor] = useState<string | null>(null)
  const listEnd = useRef<HTMLDivElement>(null)

  const messages = conversation.messages
  const lastText = messages[messages.length - 1]?.text.length ?? 0
  useEffect(() => {
    listEnd.current?.scrollIntoView({ block: 'end', behavior: 'smooth' })
  }, [messages.length, lastText, conversation.id])

  const questionBefore = (index: number) =>
    messages
      .slice(0, index)
      .reverse()
      .find((m) => m.role === 'user')?.text ?? ''

  const handleAction = (index: number) => (a: AnswerAction) => {
    if (a.type === 'createTicket') setTicketFor(questionBefore(index))
  }

  return (
    <div className="flex h-full flex-col">
      {/* Asistan başlığı */}
      <div className="flex items-center justify-between gap-3 border-b border-line bg-card/60 px-4 py-3 md:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <AssistantAvatar size="lg" />
          <div className="min-w-0">
            <h1 className="text-base font-bold tracking-tight">Sor İK</h1>
            <p className="flex items-center gap-1.5 truncate text-xs text-muted">
              <span className="size-1.5 rounded-full bg-ok" aria-hidden="true" /> Atlas Teknoloji İK asistanı
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className="group relative hidden items-center gap-1.5 rounded-full border border-brand/30 bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand-ink sm:inline-flex"
            tabIndex={0}
            aria-describedby="smart-ctx-tip"
          >
            <BrainCircuit className="size-3.5" aria-hidden="true" /> Akıllı Bağlam
            <span
              id="smart-ctx-tip"
              role="tooltip"
              className="pointer-events-none absolute right-0 top-full z-10 mt-2 w-60 rounded-lg border border-line bg-card px-3 py-2 text-xs font-normal text-muted opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus:opacity-100"
            >
              Son {MAX_TURNS} mesajı hatırlar; "Peki en son ne zaman kullandım?" gibi takip sorularını anlar.
            </span>
          </span>
          <Button variant="ghost" size="sm" onClick={() => setHistoryOpen(true)} aria-label="Sohbet geçmişi">
            <History className="size-4" aria-hidden="true" /> <span className="hidden sm:inline">Geçmiş</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={chat.newConversation}
            disabled={messages.length === 0 || chat.isBusy}
            aria-label="Sohbeti temizle"
          >
            <SquarePen className="size-4" aria-hidden="true" /> <span className="hidden sm:inline">Temizle</span>
          </Button>
        </div>
      </div>

      {/* Mesajlar */}
      <div className="min-h-0 flex-1 overflow-y-auto" aria-live="polite" aria-busy={chat.isBusy}>
        <div className="mx-auto max-w-3xl space-y-6 px-4 py-6 md:px-6">
          {messages.length === 0 ? (
            <div className="fade-up pt-4 sm:pt-10">
              <AssistantAvatar size="lg" />
              <h2 className="mt-4 text-2xl font-bold tracking-tight">
                Merhaba {currentEmployee.firstName}, size nasıl yardımcı olabilirim?
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
                İzin bakiyenizi, fazla mesainizi, maaş gününü ya da şirket politikalarını sorabilirsiniz. Cevaplarımı
                İK'nın yayımladığı dokümanlara dayandırır ve kaynağını gösteririm.
              </p>
              <div className="mt-6">
                <SuggestionChips onPick={chat.send} disabled={chat.isBusy} />
              </div>
            </div>
          ) : (
            messages.map((m, i) =>
              m.role === 'user' ? (
                <UserBubble key={m.id} text={m.text} employee={currentEmployee} />
              ) : (
                <AssistantCard
                  key={m.id}
                  message={m}
                  question={questionBefore(i)}
                  onStreamed={chat.markStreamed}
                  onRetry={chat.retry}
                  onValue={setDetail}
                  onAction={handleAction(i)}
                />
              ),
            )
          )}
          <div ref={listEnd} />
        </div>
      </div>

      {/* Giriş */}
      <div className="border-t border-line bg-surface/80 px-4 py-3 backdrop-blur md:px-6">
        <div className="mx-auto max-w-3xl">
          <ChatInput onSend={chat.send} disabled={chat.isBusy} />
          <p className="mt-1.5 text-center text-[11px] text-faint">
            Sor İK yalnızca şirket dokümanlarına dayanır; emin olmadığında İK'ya yönlendirir.
          </p>
        </div>
      </div>

      <ChatHistoryDrawer
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        conversations={chat.conversations}
        activeId={conversation.id}
        onSelect={chat.selectConversation}
        onDelete={chat.deleteConversation}
        onNew={chat.newConversation}
      />
      <DetailPanel action={detail} onClose={() => setDetail(null)} />
      <TicketModal open={ticketFor !== null} onClose={() => setTicketFor(null)} question={ticketFor ?? ''} />
    </div>
  )
}

import { History, MessageSquare, Plus, Trash2 } from 'lucide-react'
import type { Conversation } from '../../hooks/useChat'
import { Button, IconButton } from '../ui/Button'
import { Drawer } from '../ui/Drawer'
import { EmptyState } from '../ui/EmptyState'

function when(iso: string) {
  const [date, time] = iso.split('T')
  const [y, m, d] = date.split('-')
  return `${d}.${m}.${y} ${time?.slice(0, 5) ?? ''}`
}

export function ChatHistoryDrawer({
  open,
  onClose,
  conversations,
  activeId,
  onSelect,
  onDelete,
  onNew,
}: {
  open: boolean
  onClose(): void
  conversations: Conversation[]
  activeId: string
  onSelect(id: string): void
  onDelete(id: string): void
  onNew(): void
}) {
  const list = conversations.filter((c) => c.messages.length > 0)
  return (
    <Drawer open={open} onClose={onClose} title="Sohbet geçmişi" description="Yalnızca bu kullanıcıya ait sohbetler gösterilir.">
      <Button
        className="mb-4 w-full"
        onClick={() => {
          onNew()
          onClose()
        }}
      >
        <Plus className="size-4" aria-hidden="true" /> Yeni sohbet
      </Button>
      {list.length === 0 ? (
        <EmptyState compact icon={History} title="Henüz sohbet yok" description="Sorduğunuz sorular burada listelenecek." />
      ) : (
        <ul className="space-y-1.5">
          {list.map((c) => (
            <li key={c.id} className="group flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  onSelect(c.id)
                  onClose()
                }}
                aria-current={c.id === activeId ? 'true' : undefined}
                className={`flex min-w-0 flex-1 items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-card-muted ${
                  c.id === activeId ? 'bg-brand-soft/70' : ''
                }`}
              >
                <MessageSquare className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-ink">{c.title}</span>
                  <span className="block text-xs text-muted">
                    {when(c.createdAt)} · {c.messages.filter((m) => m.role === 'user').length} soru
                  </span>
                </span>
              </button>
              <IconButton label={`"${c.title}" sohbetini sil`} onClick={() => onDelete(c.id)} className="hover:text-danger">
                <Trash2 className="size-4" />
              </IconButton>
            </li>
          ))}
        </ul>
      )}
    </Drawer>
  )
}

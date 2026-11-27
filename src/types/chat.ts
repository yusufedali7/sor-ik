import type { Answer, ConversationContext } from '../engine/types'

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  answer?: Answer
  status: 'pending' | 'streaming' | 'done' | 'error'
  createdAt: string
}

export interface Conversation {
  id: string
  employeeId: string
  title: string
  createdAt: string
  messages: ChatMessage[]
  context: ConversationContext
}

export interface ChatStore {
  conversations: Conversation[]
  /** employeeId → aktif konuşma id'si */
  active: Record<string, string>
}

export const EMPTY_CHAT_STORE: ChatStore = { conversations: [], active: {} }

/** Bozuk kayıtlara karşı yalnızca şekli garanti eder (mesaj durumlarına dokunmaz). */
export function ensureChatShape(store: ChatStore): ChatStore {
  if (!store || !Array.isArray(store.conversations)) return EMPTY_CHAT_STORE
  return { conversations: store.conversations, active: store.active ?? {} }
}

/** Uygulama açılışında: yarıda kalmış istekler hataya, yarıda kalmış akışlar tamamlanmışa çevrilir. */
export function sanitizeChatStore(store: ChatStore): ChatStore {
  const base = ensureChatShape(store)
  return {
    active: base.active,
    conversations: base.conversations.map((c) => ({
      ...c,
      context: c.context ?? { turns: [] },
      messages: (c.messages ?? []).map((m) =>
        m.status === 'pending'
          ? { ...m, status: 'error' as const }
          : m.status === 'streaming'
            ? { ...m, status: 'done' as const }
            : m,
      ),
    })),
  }
}

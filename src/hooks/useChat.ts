// Sohbet mantığı: çalışan başına konuşmalar, sağlayıcıya istek, bağlam hafızasının taşınması
// ve soru günlüğü. Bir çalışan yalnızca kendi konuşmalarını görür.
import { useCallback, useMemo } from 'react'
import { type AnswerProvider, type ConversationContext, EMPTY_CONTEXT, answerToPlainText } from '../engine'
import { newId, nowISO } from '../lib/clock'
import { useAppState } from '../state/AppState'
import { type ChatMessage, type Conversation, ensureChatShape } from '../types/chat'

export type { ChatMessage, Conversation } from '../types/chat'

const MAX_CONVERSATIONS_PER_EMPLOYEE = 30

function titleFrom(q: string) {
  return q.length > 48 ? `${q.slice(0, 47)}…` : q
}

function emptyConversation(employeeId: string): Conversation {
  return { id: newId('chat'), employeeId, title: 'Yeni sohbet', createdAt: nowISO(), messages: [], context: EMPTY_CONTEXT }
}

export function useChat(provider: AnswerProvider) {
  const { currentEmployee, engineData, logQuestion, chatStore, setChatStore } = useAppState()
  const employeeId = currentEmployee.id

  const conversations = useMemo(
    () =>
      chatStore.conversations
        .filter((c) => c.employeeId === employeeId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [chatStore.conversations, employeeId],
  )
  const activeId = chatStore.active[employeeId]
  // Aktif konuşma yoksa henüz kaydedilmemiş boş bir konuşma gösterilir (ilk mesajda kaydedilir).
  // Taslak kaydedildiğinde (liste uzunluğu değişince) yeni bir taslak id'si üretilir.
  const storedCount = chatStore.conversations.length
  const draft = useMemo(() => emptyConversation(employeeId), [employeeId, storedCount])
  const conversation = conversations.find((c) => c.id === activeId) ?? (activeId === undefined ? conversations[0] : undefined) ?? draft

  const updateConversation = useCallback(
    (id: string, fn: (c: Conversation) => Conversation) =>
      setChatStore((s) => {
        const base = ensureChatShape(s)
        return { ...base, conversations: base.conversations.map((c) => (c.id === id ? fn(c) : c)) }
      }),
    [setChatStore],
  )

  const updateMessage = useCallback(
    (convId: string, msgId: string, patch: Partial<ChatMessage>) =>
      updateConversation(convId, (c) => ({
        ...c,
        messages: c.messages.map((m) => (m.id === msgId ? { ...m, ...patch } : m)),
      })),
    [updateConversation],
  )

  const ask = useCallback(
    async (convId: string, assistantId: string, question: string, context: ConversationContext) => {
      const employee = currentEmployee
      try {
        const result = await provider.answer({ question, employee, context, data: engineData })
        updateConversation(convId, (c) => ({
          ...c,
          context: result.context,
          messages: c.messages.map((m) =>
            m.id === assistantId
              ? { ...m, answer: result.answer, text: answerToPlainText(result.answer), status: 'streaming' }
              : m,
          ),
        }))
        logQuestion({ employeeId: employee.id, question, intent: result.answer.intent, answered: result.answer.answered })
      } catch {
        updateMessage(convId, assistantId, { status: 'error' })
      }
    },
    [provider, currentEmployee, engineData, updateConversation, updateMessage, logQuestion],
  )

  const isBusy = conversation.messages.some((m) => m.status === 'pending')

  const send = useCallback(
    (raw: string) => {
      const question = raw.trim()
      if (!question || isBusy) return
      const conv = conversation
      const userMsg: ChatMessage = { id: newId('msg'), role: 'user', text: question, status: 'done', createdAt: nowISO() }
      const botMsg: ChatMessage = { id: newId('msg'), role: 'assistant', text: '', status: 'pending', createdAt: nowISO() }

      setChatStore((s) => {
        const base = ensureChatShape(s)
        const exists = base.conversations.some((c) => c.id === conv.id)
        let list = exists
          ? base.conversations.map((c) => (c.id === conv.id ? { ...c, messages: [...c.messages, userMsg, botMsg] } : c))
          : [{ ...conv, title: titleFrom(question), messages: [userMsg, botMsg] }, ...base.conversations]
        // Çalışan başına en fazla 30 konuşma tutulur.
        const mine = list
          .filter((c) => c.employeeId === conv.employeeId)
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        const drop = new Set(mine.slice(MAX_CONVERSATIONS_PER_EMPLOYEE).map((c) => c.id))
        list = list.filter((c) => !drop.has(c.id))
        return { conversations: list, active: { ...base.active, [conv.employeeId]: conv.id } }
      })
      void ask(conv.id, botMsg.id, question, conv.context)
    },
    [conversation, isBusy, setChatStore, ask],
  )

  const retry = useCallback(
    (assistantId: string) => {
      const idx = conversation.messages.findIndex((m) => m.id === assistantId)
      const question = conversation.messages
        .slice(0, idx)
        .reverse()
        .find((m) => m.role === 'user')?.text
      if (!question || isBusy) return
      updateMessage(conversation.id, assistantId, { status: 'pending' })
      void ask(conversation.id, assistantId, question, conversation.context)
    },
    [conversation, isBusy, updateMessage, ask],
  )

  const markStreamed = useCallback(
    (msgId: string) => updateMessage(conversation.id, msgId, { status: 'done' }),
    [conversation.id, updateMessage],
  )

  /** "Sohbeti temizle": geçmiş korunur, boş bir konuşma açılır. */
  const newConversation = useCallback(() => {
    setChatStore((s) => {
      const base = ensureChatShape(s)
      return { ...base, active: { ...base.active, [employeeId]: '' } }
    })
  }, [employeeId, setChatStore])

  const selectConversation = useCallback(
    (id: string) =>
      setChatStore((s) => {
        const base = ensureChatShape(s)
        return { ...base, active: { ...base.active, [employeeId]: id } }
      }),
    [employeeId, setChatStore],
  )

  const deleteConversation = useCallback(
    (id: string) =>
      setChatStore((s) => {
        const base = ensureChatShape(s)
        return { ...base, conversations: base.conversations.filter((c) => c.id !== id) }
      }),
    [setChatStore],
  )

  return {
    conversation,
    conversations,
    send,
    retry,
    markStreamed,
    newConversation,
    selectConversation,
    deleteConversation,
    isBusy,
  }
}

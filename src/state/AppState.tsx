// Uygulama genelindeki durum: giriş yapan çalışan, tema ve localStorage'da tutulan
// kullanıcı verileri (izin talepleri, eklenen SSS'ler, İK talepleri, geri bildirim, soru günlüğü).
import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react'
import type { EngineData } from '../engine'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { newId, nowISO } from '../lib/clock'
import { createTicketNumber } from '../lib/ticket'
import { employees, faqs as mockFaqs, leaveHistory, overtime, policies, TODAY } from '../mocks'
import type { Employee, FaqItem, Feedback, LeaveRecord, QuestionLogEntry, Ticket } from '../types'
import { type ChatStore, EMPTY_CHAT_STORE, sanitizeChatStore } from '../types/chat'

type Theme = 'light' | 'dark'

export interface AppState {
  employees: Employee[]
  currentEmployee: Employee
  setCurrentEmployeeId(id: string): void
  theme: Theme
  toggleTheme(): void
  leaveRecords: LeaveRecord[]
  addLeaveRequest(r: Omit<LeaveRecord, 'id' | 'status' | 'createdAt'>): LeaveRecord
  faqs: FaqItem[]
  addFaq(f: Omit<FaqItem, 'id' | 'custom' | 'createdAt'>): FaqItem
  tickets: Ticket[]
  addTicket(t: { question: string; details: string; category: string }): Ticket
  feedback: Record<string, Feedback>
  setFeedback(messageId: string, f: Feedback): void
  questionLog: QuestionLogEntry[]
  logQuestion(e: Omit<QuestionLogEntry, 'id' | 'at'>): void
  engineData: EngineData
  /** Sohbetler uygulama düzeyinde tutulur; sayfa değişse de bekleyen cevaplar kaybolmaz. */
  chatStore: ChatStore
  setChatStore(fn: (prev: ChatStore) => ChatStore): void
}

const AppStateContext = createContext<AppState | null>(null)

function initialTheme(): Theme {
  try {
    return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [currentId, setCurrentId] = useLocalStorage('currentUser', employees[0].id)
  const [theme, setTheme] = useLocalStorage<Theme>('theme', initialTheme())
  const [leaveRequests, setLeaveRequests] = useLocalStorage<LeaveRecord[]>('leaveRequests', [])
  const [customFaqs, setCustomFaqs] = useLocalStorage<FaqItem[]>('customFaqs', [])
  const [tickets, setTickets] = useLocalStorage<Ticket[]>('tickets', [])
  const [feedback, setFeedbackMap] = useLocalStorage<Record<string, Feedback>>('feedback', {})
  const [questionLog, setQuestionLog] = useLocalStorage<QuestionLogEntry[]>('questionLog', [])
  const [chatStore, setChatStore] = useLocalStorage<ChatStore>('chats', EMPTY_CHAT_STORE, sanitizeChatStore)

  // Bozuk/eskimiş bir kullanıcı id'si kaydedilmişse ilk çalışana düş.
  const currentEmployee = employees.find((e) => e.id === currentId) ?? employees[0]

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  const leaveRecords = useMemo(
    () => [...leaveHistory, ...(Array.isArray(leaveRequests) ? leaveRequests : [])],
    [leaveRequests],
  )
  const faqs = useMemo(() => [...mockFaqs, ...(Array.isArray(customFaqs) ? customFaqs : [])], [customFaqs])

  const addLeaveRequest = useCallback<AppState['addLeaveRequest']>(
    (r) => {
      const record: LeaveRecord = { ...r, id: newId('lv'), status: 'bekliyor', createdAt: TODAY }
      setLeaveRequests((prev) => [...prev, record])
      return record
    },
    [setLeaveRequests],
  )

  const addFaq = useCallback<AppState['addFaq']>(
    (f) => {
      const item: FaqItem = { ...f, id: newId('faq'), custom: true, createdAt: nowISO() }
      setCustomFaqs((prev) => [...prev, item])
      return item
    },
    [setCustomFaqs],
  )

  const addTicket = useCallback<AppState['addTicket']>(
    (t) => {
      const ticket: Ticket = {
        ...t,
        id: newId('tkt'),
        number: createTicketNumber(tickets.length, TODAY),
        employeeId: currentEmployee.id,
        createdAt: nowISO(),
        status: 'Açık',
      }
      setTickets((prev) => [ticket, ...prev])
      return ticket
    },
    [tickets.length, currentEmployee.id, setTickets],
  )

  const setFeedback = useCallback<AppState['setFeedback']>(
    (messageId, f) => setFeedbackMap((prev) => ({ ...prev, [messageId]: f })),
    [setFeedbackMap],
  )

  const logQuestion = useCallback<AppState['logQuestion']>(
    (e) => setQuestionLog((prev) => [...prev, { ...e, id: newId('q'), at: nowISO() }].slice(-500)),
    [setQuestionLog],
  )

  const engineData = useMemo<EngineData>(
    () => ({ leaveHistory: leaveRecords, overtime, policies, faqs, today: TODAY }),
    [leaveRecords, faqs],
  )

  const value: AppState = {
    employees,
    currentEmployee,
    setCurrentEmployeeId: setCurrentId,
    theme,
    toggleTheme: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
    leaveRecords,
    addLeaveRequest,
    faqs,
    addFaq,
    tickets: Array.isArray(tickets) ? tickets : [],
    addTicket,
    feedback: feedback && typeof feedback === 'object' ? feedback : {},
    setFeedback,
    questionLog: Array.isArray(questionLog) ? questionLog : [],
    logQuestion,
    engineData,
    chatStore,
    setChatStore,
  }

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
}

export function useAppState(): AppState {
  const ctx = useContext(AppStateContext)
  if (!ctx) throw new Error('useAppState, AppStateProvider içinde kullanılmalı')
  return ctx
}

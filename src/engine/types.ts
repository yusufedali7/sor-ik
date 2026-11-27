import type { Employee, FaqItem, LeaveBalance, LeaveRecord, LeaveType, OvertimeMonth, Policy } from '../types'

export type Intent =
  | 'izin_bakiyesi'
  | 'son_izin'
  | 'izin_basvurusu'
  | 'mesai'
  | 'politika_sorusu'
  | 'oryantasyon'
  | 'maas_gunu'
  | 'selamlama'
  | 'bilinmeyen'

/** Bağlam hafızasındaki tek bir soru-cevap turu. */
export interface ContextTurn {
  question: string
  intent: Intent
  leaveType?: LeaveType
  /** Cevapta bahsedilen izin kaydı ("Onaylandı mı?" takip sorusu için) */
  recordId?: string
  policyId?: string
  sectionId?: string
}

/** Son 3 tur; en yeni sondadır. */
export interface ConversationContext {
  turns: ContextTurn[]
}

export interface IntentResult {
  intent: Intent
  leaveType?: LeaveType
  focus?: 'status'
  followUp: boolean
}

// ---- Cevap şeması ----------------------------------------------------------
// Gerçek bir LLM sağlayıcısı da bu şemayı döndürmelidir; arayüz yalnızca bunu bilir.

export type ValueAction =
  | { type: 'openLeaveDetail'; leaveType: LeaveType }
  | { type: 'openOvertimeDetail' }

/** Cevap metni parçaları: düz metin veya tıklanabilir değer ("9 gün"). */
export type AnswerPart =
  | { kind: 'text'; text: string }
  | { kind: 'value'; text: string; action: ValueAction }

export type AnswerCard =
  | { type: 'leaveBalance'; balance: LeaveBalance; focus: LeaveType }
  | { type: 'lastLeave'; record: LeaveRecord; pendingCount: number }
  | { type: 'overtime'; months: OvertimeMonth[]; totalHours: number }
  | { type: 'checklist'; title: string; items: string[] }

export interface SourceRef {
  policyId: string
  sectionId: string
  policyTitle: string
  sectionHeading: string
  excerpt: string
}

export type AnswerAction =
  | { type: 'createTicket' }
  | { type: 'newLeaveRequest' }
  | { type: 'openDocument'; policyId: string; sectionId: string }

export interface Answer {
  intent: Intent
  parts: AnswerPart[]
  card?: AnswerCard
  sources: SourceRef[]
  actions: AnswerAction[]
  /** false → dokümanlarda bilgi bulunamadı (analitikte "cevaplanamayan") */
  answered: boolean
}

export interface EngineData {
  leaveHistory: LeaveRecord[]
  overtime: OvertimeMonth[]
  policies: Policy[]
  faqs: FaqItem[]
  /** YYYY-MM-DD */
  today: string
}

export interface AnswerRequest {
  question: string
  employee: Employee
  context: ConversationContext
  data: EngineData
}

export interface AnswerResult {
  answer: Answer
  context: ConversationContext
}

/** Cevap sağlayıcı sözleşmesi. Mock sağlayıcı yerine gerçek bir LLM/RAG sağlayıcısı takılabilir. */
export interface AnswerProvider {
  readonly name: string
  answer(req: AnswerRequest): Promise<AnswerResult>
}

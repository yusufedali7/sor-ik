import type { LeaveType } from '../types'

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

// Domain tipleri. Motor tipleri (Intent, Answer, ...) src/engine/types.ts içindedir.

export type LeaveType = 'yillik' | 'mazeret' | 'hastalik' | 'ucretsiz'
export type LeaveStatus = 'onaylandi' | 'bekliyor' | 'reddedildi'

export interface Employee {
  id: string
  firstName: string
  lastName: string
  fullName: string
  department: string
  position: string
  /** YYYY-MM-DD */
  hireDate: string
  managerId: string | null
  managerName: string | null
  initials: string
  email: string
}

export interface LeaveRecord {
  id: string
  employeeId: string
  type: LeaveType
  startDate: string
  endDate: string
  /** İş günü sayısı (Pzt–Cum) */
  days: number
  status: LeaveStatus
  approverName?: string
  note?: string
  createdAt: string
}

export interface LeaveBucket {
  entitled: number
  used: number
  remaining: number
}

export interface LeaveBalance {
  employeeId: string
  year: number
  annual: LeaveBucket
  excuse: LeaveBucket
  sick: LeaveBucket
  pendingAnnualDays: number
  yearsOfService: number
  /** Yıllık hak henüz oluşmadıysa ilk hak tarihi */
  nextEntitlementDate?: string
}

export interface OvertimeMonth {
  employeeId: string
  /** YYYY-MM */
  month: string
  label: string
  hours: number
  paid: boolean
}

export type PolicyCategory =
  | 'İzin'
  | 'Çalışma Düzeni'
  | 'Finans'
  | 'Oryantasyon'
  | 'Yan Haklar'
  | 'Kurallar'

export interface PolicySection {
  id: string
  heading: string
  body: string
}

export interface Policy {
  id: string
  title: string
  category: PolicyCategory
  updatedAt: string
  summary: string
  sections: PolicySection[]
}

export interface FaqItem {
  id: string
  question: string
  answer: string
  keywords: string[]
  policyRef?: { policyId: string; sectionId: string }
  custom?: boolean
  createdAt?: string
}

// ---- Uygulama durumu (localStorage'da tutulur) ---------------------------

export interface Ticket {
  id: string
  number: string
  employeeId: string
  question: string
  details: string
  category: string
  createdAt: string
  status: 'Açık' | 'İnceleniyor'
}

export interface Feedback {
  rating: 'up' | 'down' | null
  comment?: string
  question: string
  at: string
}

export interface QuestionLogEntry {
  id: string
  employeeId: string
  question: string
  intent: import('../engine/types').Intent
  answered: boolean
  at: string
}

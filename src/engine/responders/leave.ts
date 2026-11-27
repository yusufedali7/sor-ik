// İzinle ilgili kişisel cevaplar: bakiye, son izin, talep durumu, başvuru adımları.
import { formatDateTR } from '../../lib/dates'
import { LEAVE_TYPE_LABELS, availableDays, getLeaveBalance, latestTakenLeave } from '../../lib/leave'
import type { LeaveRecord, LeaveType } from '../../types'
import type { AnswerPart, AnswerRequest } from '../types'
import { type Responder, text, value, withSource } from './shared'

const BALANCE_SECTION: Record<LeaveType, string> = {
  yillik: 'yillik-izin-haklari',
  mazeret: 'mazeret-izni',
  hastalik: 'hastalik-izni',
  ucretsiz: 'ucretsiz-izin',
}

const lower = (s: string) => s.toLocaleLowerCase('tr-TR')

function rangeText(r: LeaveRecord): string {
  return r.startDate === r.endDate
    ? formatDateTR(r.startDate)
    : `${formatDateTR(r.startDate)} – ${formatDateTR(r.endDate)}`
}

function myRecords(req: AnswerRequest): LeaveRecord[] {
  return req.data.leaveHistory.filter((r) => r.employeeId === req.employee.id)
}

export const leaveBalance: Responder = (req, intent) => {
  const { employee, data } = req
  const balance = getLeaveBalance(employee, data.leaveHistory, data.today)
  const focus: LeaveType = intent.leaveType === 'mazeret' || intent.leaveType === 'hastalik' ? intent.leaveType : 'yillik'
  const action = { type: 'openLeaveDetail' as const, leaveType: focus }
  let parts: AnswerPart[]

  if (focus === 'mazeret' || focus === 'hastalik') {
    const b = focus === 'mazeret' ? balance.excuse : balance.sick
    const name = focus === 'mazeret' ? 'mazeret izniniz' : 'raporsuz hastalık izniniz'
    parts = [
      text(`Kalan ${name}: `),
      value(`${b.remaining} gün`, action),
      text(`. Bu yıl ${b.entitled} günlük hakkınızın ${b.used} gününü kullandınız.`),
    ]
  } else if (balance.annual.entitled === 0) {
    parts = [
      text('Henüz yıllık izin hakkınız oluşmadı. İşe girişinizin 1. yılını doldurduğunuzda '),
      text(`(${formatDateTR(balance.nextEntitlementDate!)}) 14 gün yıllık izin hakkı kazanacaksınız. `),
      text('Bu süreçte kullanabileceğiniz mazeret izniniz: '),
      value(`${balance.excuse.remaining} gün`, { type: 'openLeaveDetail', leaveType: 'mazeret' }),
      text('.'),
    ]
  } else {
    const a = balance.annual
    parts = [
      text('Kalan yıllık izniniz: '),
      value(`${a.remaining} gün`, action),
      text(`. Bu yıl ${a.entitled} günlük hakkınızın ${a.used} gününü kullandınız.`),
    ]
    if (balance.pendingAnnualDays > 0) {
      parts.push(text(` Ayrıca onay bekleyen ${balance.pendingAnnualDays} günlük talebiniz var.`))
    }
  }

  const src = withSource(data.policies, 'izin-politikasi', BALANCE_SECTION[focus])
  return {
    answer: {
      intent: 'izin_bakiyesi',
      parts,
      card: { type: 'leaveBalance', balance, focus },
      sources: src.sources,
      actions: [{ type: 'newLeaveRequest' }],
      answered: true,
    },
    turn: { leaveType: focus },
  }
}

export const lastLeave: Responder = (req, intent) => {
  const mine = myRecords(req)
  const pending = mine.filter((r) => r.status === 'bekliyor')

  if (intent.focus === 'status') return leaveStatus(req, mine)

  const candidates = intent.leaveType ? mine.filter((r) => r.type === intent.leaveType) : mine
  const record = latestTakenLeave(candidates, req.data.today)
  if (!record) {
    const parts = [text('Henüz izin kullanmadınız.')]
    if (pending.length) parts.push(text(` Onay bekleyen ${pending.length} izin talebiniz var.`))
    parts.push(text(' İzin talebi oluşturmak isterseniz aşağıdaki butonu kullanabilirsiniz.'))
    return {
      answer: { intent: 'son_izin', parts, sources: [], actions: [{ type: 'newLeaveRequest' }], answered: true },
    }
  }

  const range = rangeText(record)
  const parts = [
    text(
      record.startDate === record.endDate
        ? `En son ${range} tarihinde ${record.days} gün ${lower(LEAVE_TYPE_LABELS[record.type])} kullandınız.`
        : `En son ${range} tarihleri arasında ${record.days} gün ${lower(LEAVE_TYPE_LABELS[record.type])} kullandınız.`,
    ),
  ]
  if (pending.length) parts.push(text(` Ayrıca onay bekleyen ${pending.length} izin talebiniz var.`))
  return {
    answer: {
      intent: 'son_izin',
      parts,
      card: { type: 'lastLeave', record, pendingCount: pending.length },
      sources: [],
      actions: [],
      answered: true,
    },
    turn: { recordId: record.id, leaveType: record.type },
  }
}

function leaveStatus(req: AnswerRequest, mine: LeaveRecord[]) {
  // Bağlamdaki kayıt yalnızca bu çalışana aitse kullanılır (kullanıcı değişince veri sızmaz).
  const ctxIds = [...req.context.turns].reverse().map((t) => t.recordId).filter(Boolean)
  const fromCtx = ctxIds.map((id) => mine.find((r) => r.id === id)).find(Boolean)
  const record = fromCtx ?? [...mine].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0]

  if (!record) {
    return {
      answer: {
        intent: 'son_izin' as const,
        parts: [text('Henüz izin kaydınız bulunmuyor. İsterseniz yeni bir izin talebi oluşturabilirsiniz.')],
        sources: [],
        actions: [{ type: 'newLeaveRequest' as const }],
        answered: true,
      },
    }
  }

  const label = lower(LEAVE_TYPE_LABELS[record.type])
  const range = rangeText(record)
  const manager = req.employee.managerName ?? 'yöneticiniz'
  const sentence =
    record.status === 'onaylandi'
      ? `Evet, ${range} tarihli ${label} talebiniz onaylandı${record.approverName ? ` (onaylayan: ${record.approverName})` : ''}.`
      : record.status === 'bekliyor'
        ? `${range} tarihli ${label} talebiniz henüz onay bekliyor. ${manager} onayladığında durum İzinlerim ekranında güncellenecek.`
        : `Maalesef, ${range} tarihli ${label} talebiniz reddedildi.${record.note ? ` Not: ${record.note}.` : ''}`
  const pendingCount = mine.filter((r) => r.status === 'bekliyor').length
  return {
    answer: {
      intent: 'son_izin' as const,
      parts: [text(sentence)],
      card: { type: 'lastLeave' as const, record, pendingCount },
      sources: [],
      actions: [],
      answered: true,
    },
    turn: { recordId: record.id, leaveType: record.type },
  }
}

export const leaveApplication: Responder = (req) => {
  const { employee, data } = req
  const balance = getLeaveBalance(employee, data.leaveHistory, data.today)
  const manager = employee.managerName ?? 'yöneticiniz'
  const parts: AnswerPart[] = [
    text('İzin talebinizi İzinlerim ekranından, izin başlangıcından en az 5 iş günü önce oluşturabilirsiniz:\n'),
    text('1. İzin türünü ve tarih aralığını seçin.\n'),
    text(`2. Talebiniz önce yöneticinizin (${manager}) onayına düşer.\n`),
    text('3. Yönetici onayından sonra İK kaydı tamamlar; durumu İzinlerim ekranından takip edebilirsiniz.'),
  ]
  const available = availableDays('yillik', balance) ?? 0
  if (balance.annual.entitled > 0) {
    parts.push(text('\nŞu an kullanabileceğiniz yıllık izin: '))
    parts.push(value(`${available} gün`, { type: 'openLeaveDetail', leaveType: 'yillik' }))
    parts.push(text('.'))
  }
  const src = withSource(data.policies, 'izin-politikasi', 'basvuru-sureci')
  return {
    answer: {
      intent: 'izin_basvurusu',
      parts,
      sources: src.sources,
      actions: [{ type: 'newLeaveRequest' }, ...src.actions],
      answered: true,
    },
    turn: { policyId: 'izin-politikasi', sectionId: 'basvuru-sureci' },
  }
}

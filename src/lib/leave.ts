import type { Employee, LeaveBalance, LeaveBucket, LeaveRecord, LeaveStatus, LeaveType } from '../types'
import { ANNUAL_LEAVE_TIERS, EXCUSE_LEAVE_DAYS, SICK_LEAVE_DAYS } from '../mocks/leaveBalances'
import { countBusinessDays, fullYearsBetween } from './dates'

export const LEAVE_TYPE_LABELS: Record<LeaveType, string> = {
  yillik: 'Yıllık izin',
  mazeret: 'Mazeret izni',
  hastalik: 'Hastalık izni',
  ucretsiz: 'Ücretsiz izin',
}

export const LEAVE_STATUS_LABELS: Record<LeaveStatus, string> = {
  onaylandi: 'Onaylandı',
  bekliyor: 'Bekliyor',
  reddedildi: 'Reddedildi',
}

export function calcAnnualEntitlement(hireDate: string, today: string): number {
  const years = fullYearsBetween(hireDate, today)
  return ANNUAL_LEAVE_TIERS.find(([minYears]) => years >= minYears)?.[1] ?? 0
}

function bucket(entitled: number, used: number): LeaveBucket {
  return { entitled, used, remaining: Math.max(0, entitled - used) }
}

function sumDays(records: LeaveRecord[], type: LeaveType, status: LeaveStatus): number {
  return records.filter((r) => r.type === type && r.status === status).reduce((n, r) => n + r.days, 0)
}

export function getLeaveBalance(employee: Employee, records: LeaveRecord[], today: string): LeaveBalance {
  const year = Number(today.slice(0, 4))
  const mine = records.filter((r) => r.employeeId === employee.id && r.startDate.startsWith(String(year)))
  const entitled = calcAnnualEntitlement(employee.hireDate, today)
  const balance: LeaveBalance = {
    employeeId: employee.id,
    year,
    annual: bucket(entitled, sumDays(mine, 'yillik', 'onaylandi')),
    excuse: bucket(EXCUSE_LEAVE_DAYS, sumDays(mine, 'mazeret', 'onaylandi')),
    sick: bucket(SICK_LEAVE_DAYS, sumDays(mine, 'hastalik', 'onaylandi')),
    pendingAnnualDays: sumDays(mine, 'yillik', 'bekliyor'),
    yearsOfService: fullYearsBetween(employee.hireDate, today),
  }
  if (entitled === 0) {
    const [y, m, d] = employee.hireDate.split('-')
    balance.nextEntitlementDate = `${Number(y) + 1}-${m}-${d}`
  }
  return balance
}

export function latestTakenLeave(records: LeaveRecord[], today: string): LeaveRecord | undefined {
  return records
    .filter((r) => r.status === 'onaylandi' && r.startDate <= today)
    .sort((a, b) => b.startDate.localeCompare(a.startDate))[0]
}

/** Yeni talepte kullanılabilecek gün: kalan − (yıllık için) onay bekleyen. */
export function availableDays(type: LeaveType, balance: LeaveBalance): number | null {
  switch (type) {
    case 'yillik':
      return Math.max(0, balance.annual.remaining - balance.pendingAnnualDays)
    case 'mazeret':
      return balance.excuse.remaining
    case 'hastalik':
      return balance.sick.remaining
    case 'ucretsiz':
      return null
  }
}

export function validateLeaveRequest(
  input: { type: LeaveType; startDate: string; endDate: string },
  balance: LeaveBalance,
  today: string,
): { days: number; errors: string[]; warnings: string[]; canSubmit: boolean } {
  const errors: string[] = []
  const warnings: string[] = []
  const { type, startDate, endDate } = input

  if (!startDate || !endDate) errors.push('Başlangıç ve bitiş tarihlerini seçin.')
  else if (endDate < startDate) errors.push('Bitiş tarihi başlangıçtan önce olamaz.')
  if (startDate && startDate < today) errors.push('Geçmiş bir tarih için talep oluşturulamaz.')

  const days = startDate && endDate ? countBusinessDays(startDate, endDate) : 0
  if (errors.length === 0 && days === 0) errors.push('Seçilen aralıkta iş günü yok.')

  const available = availableDays(type, balance)
  if (errors.length === 0 && available !== null && days > available) {
    const name = type === 'yillik' ? 'yıllık izninizi' : type === 'mazeret' ? 'mazeret izninizi' : 'hastalık izninizi'
    warnings.push(`Bu talep kullanılabilir ${name} (${available} gün) aşıyor.`)
  }

  return { days, errors, warnings, canSubmit: errors.length === 0 && warnings.length === 0 }
}

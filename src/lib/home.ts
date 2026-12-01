// Ana Sayfa hesapları (saf): özet kartları ve "Yaklaşanlar" listesi.
import type { Employee, LeaveBalance, LeaveRecord, LeaveStatus, OvertimeMonth } from '../types'
import { parseISODate } from './dates'
import { LEAVE_TYPE_LABELS, getLeaveBalance } from './leave'
import { nextPayday } from './payday'

const DAY_MS = 24 * 60 * 60 * 1000

export function daysUntil(fromIso: string, toIso: string): number {
  return Math.round((parseISODate(toIso).getTime() - parseISODate(fromIso).getTime()) / DAY_MS)
}

export function greeting(hour: number): 'Günaydın' | 'İyi günler' | 'İyi akşamlar' {
  if (hour >= 5 && hour < 12) return 'Günaydın'
  if (hour >= 12 && hour < 18) return 'İyi günler'
  return 'İyi akşamlar'
}

export interface HomeSummary {
  balance: LeaveBalance
  nextPayday: string
  daysToPayday: number
  pendingCount: number
  overtimeThisMonth: number
}

export function homeSummary(employee: Employee, records: LeaveRecord[], overtime: OvertimeMonth[], today: string): HomeSummary {
  const payday = nextPayday(today)
  return {
    balance: getLeaveBalance(employee, records, today),
    nextPayday: payday,
    daysToPayday: daysUntil(today, payday),
    pendingCount: records.filter((r) => r.employeeId === employee.id && r.status === 'bekliyor').length,
    overtimeThisMonth: overtime.find((o) => o.employeeId === employee.id && o.month === today.slice(0, 7))?.hours ?? 0,
  }
}

export interface UpcomingItem {
  date: string
  endDate?: string
  kind: 'izin' | 'maas'
  title: string
  status?: LeaveStatus
}

/** Bugün ve sonrasındaki kişisel olaylar: onaylı/bekleyen izinler ve maaş günü (en fazla 5). */
export function upcomingItems(employee: Employee, records: LeaveRecord[], today: string): UpcomingItem[] {
  const leaves: UpcomingItem[] = records
    .filter((r) => r.employeeId === employee.id && r.status !== 'reddedildi' && r.endDate >= today)
    .map((r) => ({ date: r.startDate, endDate: r.endDate, kind: 'izin', title: `${LEAVE_TYPE_LABELS[r.type]} · ${r.days} gün`, status: r.status }))
  const payday: UpcomingItem = { date: nextPayday(today), kind: 'maas', title: 'Maaş ödemesi' }
  return [...leaves, payday].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5)
}

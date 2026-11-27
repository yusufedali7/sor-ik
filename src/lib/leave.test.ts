import { describe, expect, it } from 'vitest'
import { TODAY } from '../mocks/today'
import { getEmployee, leaveHistory } from '../mocks'
import {
  calcAnnualEntitlement,
  getLeaveBalance,
  latestTakenLeave,
  validateLeaveRequest,
} from './leave'
import type { LeaveType } from '../types'

const elif = getEmployee('emp-elif')!
const can = getEmployee('emp-can')!
const elifRecords = leaveHistory.filter((r) => r.employeeId === 'emp-elif')
const elifBalance = getLeaveBalance(elif, leaveHistory, TODAY)

function v(type: LeaveType, startDate: string, endDate: string) {
  return validateLeaveRequest({ type, startDate, endDate }, elifBalance, TODAY)
}

describe('calcAnnualEntitlement', () => {
  it('1 yıldan az kıdemde hak vermez', () => {
    expect(calcAnnualEntitlement('2026-09-01', TODAY)).toBe(0)
  })
  it('1–5 yıl arası 14 gün verir', () => {
    expect(calcAnnualEntitlement('2023-01-16', TODAY)).toBe(14)
    expect(calcAnnualEntitlement('2021-11-27', TODAY)).toBe(14)
  })
  it('5–15 yıl arası 20 gün verir (5. yıl dönümü dahil)', () => {
    expect(calcAnnualEntitlement('2021-11-26', TODAY)).toBe(20)
    expect(calcAnnualEntitlement('2019-03-04', TODAY)).toBe(20)
  })
  it('15 yıl ve üzeri 26 gün verir', () => {
    expect(calcAnnualEntitlement('2011-11-26', TODAY)).toBe(26)
  })
})

describe('getLeaveBalance', () => {
  it('Elif için onaylı kayıtlardan yıllık bakiyeyi hesaplar', () => {
    expect(elifBalance.annual).toEqual({ entitled: 20, used: 11, remaining: 9 })
    expect(elifBalance.pendingAnnualDays).toBe(4)
    expect(elifBalance.excuse).toEqual({ entitled: 5, used: 1, remaining: 4 })
    expect(elifBalance.yearsOfService).toBe(7)
  })
  it('hakkı oluşmamış çalışan için ilk hak tarihini verir', () => {
    const c = getLeaveBalance(can, leaveHistory, TODAY)
    expect(c.annual.entitled).toBe(0)
    expect(c.nextEntitlementDate).toBe('2027-09-01')
  })
})

describe('latestTakenLeave', () => {
  it('bugüne kadar başlamış en yeni onaylı kaydı döner', () => {
    expect(latestTakenLeave(elifRecords, TODAY)?.startDate).toBe('2026-11-03')
  })
  it('kayıt yoksa undefined döner', () => {
    expect(latestTakenLeave([], TODAY)).toBeUndefined()
  })
})

describe('validateLeaveRequest', () => {
  it('ters aralığı reddeder', () => {
    const r = v('yillik', '2026-12-03', '2026-12-01')
    expect(r.errors).toContain('Bitiş tarihi başlangıçtan önce olamaz.')
    expect(r.canSubmit).toBe(false)
  })
  it('geçmiş tarihi reddeder', () => {
    expect(v('yillik', '2026-11-20', '2026-11-20').errors).toContain(
      'Geçmiş bir tarih için talep oluşturulamaz.',
    )
  })
  it('iş günü içermeyen aralığı reddeder', () => {
    expect(v('yillik', '2026-11-28', '2026-11-29').errors).toContain('Seçilen aralıkta iş günü yok.')
  })
  it('kalan − bekleyen kadar yıllık izne izin verir', () => {
    const r = v('yillik', '2026-12-01', '2026-12-07')
    expect(r.days).toBe(5)
    expect(r.canSubmit).toBe(true)
    expect(r.warnings).toEqual([])
  })
  it('bekleyenlerle birlikte bakiyeyi aşan yıllık izni engeller', () => {
    const r = v('yillik', '2026-12-01', '2026-12-08')
    expect(r.warnings).toContain('Bu talep kullanılabilir yıllık izninizi (5 gün) aşıyor.')
    expect(r.canSubmit).toBe(false)
  })
  it('mazeret iznini kendi kovasından kontrol eder', () => {
    expect(v('mazeret', '2026-12-01', '2026-12-04').canSubmit).toBe(true)
  })
})

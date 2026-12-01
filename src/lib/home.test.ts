import { describe, expect, it } from 'vitest'
import { getEmployee, leaveHistory, overtime, TODAY } from '../mocks'
import { daysUntil, greeting, homeSummary, upcomingItems } from './home'

const elif = getEmployee('emp-elif')!
const can = getEmployee('emp-can')!

describe('daysUntil', () => {
  it('iki tarih arasındaki gün farkını verir', () => {
    expect(daysUntil('2026-11-26', '2026-12-15')).toBe(19)
    expect(daysUntil('2026-11-26', '2026-11-26')).toBe(0)
  })
})

describe('greeting', () => {
  it('saate göre selam verir', () => {
    expect(greeting(9)).toBe('Günaydın')
    expect(greeting(14)).toBe('İyi günler')
    expect(greeting(21)).toBe('İyi akşamlar')
    expect(greeting(3)).toBe('İyi akşamlar')
  })
})

describe('homeSummary', () => {
  it('Elif için özet kartlarının değerlerini hesaplar', () => {
    const s = homeSummary(elif, leaveHistory, overtime, TODAY)
    expect(s.balance.annual.remaining).toBe(9)
    expect(s.nextPayday).toBe('2026-12-15')
    expect(s.daysToPayday).toBe(19)
    expect(s.pendingCount).toBe(1)
    expect(s.overtimeThisMonth).toBe(4)
  })
  it('hakkı oluşmamış yeni çalışanda çökmez', () => {
    const s = homeSummary(can, leaveHistory, overtime, TODAY)
    expect(s.balance.annual.entitled).toBe(0)
    expect(s.pendingCount).toBe(0)
    expect(s.overtimeThisMonth).toBe(3)
  })
})

describe('upcomingItems', () => {
  it('bugün ve sonrasını tarihe göre sıralar', () => {
    const items = upcomingItems(elif, leaveHistory, TODAY)
    expect(items[0]).toMatchObject({ date: '2026-12-15', kind: 'maas' })
    expect(items[1]).toMatchObject({ date: '2026-12-28', kind: 'izin', status: 'bekliyor' })
  })
  it('izni olmayan çalışanda yalnızca maaş günü vardır', () => {
    expect(upcomingItems(can, leaveHistory, TODAY).map((i) => i.kind)).toEqual(['maas'])
  })
  it('reddedilen ve geçmiş izinleri göstermez', () => {
    const z = getEmployee('emp-zeynep')!
    expect(upcomingItems(z, leaveHistory, TODAY).every((i) => i.kind === 'maas')).toBe(true)
  })
})

import { describe, expect, it } from 'vitest'
import { nextPayday } from './payday'

describe('nextPayday', () => {
  it('ayın 15i geçtiyse sonraki ayın 15ini verir', () => {
    expect(nextPayday('2026-11-26')).toBe('2026-12-15')
  })
  it('15i hafta sonuna denk gelirse önceki Cumayı verir', () => {
    expect(nextPayday('2026-11-10')).toBe('2026-11-13')
  })
  it('kaydırılmış ödeme günü geçtiyse sonraki aya geçer', () => {
    expect(nextPayday('2026-11-14')).toBe('2026-12-15')
  })
  it('ödeme günü bugünse bugünü verir', () => {
    expect(nextPayday('2026-12-15')).toBe('2026-12-15')
  })
  it('yıl sonunu doğru aşar', () => {
    expect(nextPayday('2026-12-20')).toBe('2027-01-15')
  })
})

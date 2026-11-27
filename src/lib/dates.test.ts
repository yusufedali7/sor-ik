import { describe, expect, it } from 'vitest'
import {
  addDays,
  countBusinessDays,
  formatDateLongTR,
  formatDateTR,
  fullYearsBetween,
  isWeekend,
  parseISODate,
  toISODate,
} from './dates'

describe('dates', () => {
  it('ISO tarihini Türkçe kısa biçime çevirir', () => {
    expect(formatDateTR('2026-11-03')).toBe('03.11.2026')
  })

  it('ISO tarihini gün adıyla uzun biçime çevirir', () => {
    expect(formatDateLongTR('2026-12-15')).toBe('15 Aralık 2026 Salı')
  })

  it('tam yıl farkını yıl dönümünü dahil ederek hesaplar', () => {
    expect(fullYearsBetween('2019-03-04', '2026-11-26')).toBe(7)
    expect(fullYearsBetween('2021-11-26', '2026-11-26')).toBe(5)
    expect(fullYearsBetween('2021-11-27', '2026-11-26')).toBe(4)
  })

  it('iş günlerini iki uç dahil sayar', () => {
    expect(countBusinessDays('2026-11-27', '2026-12-02')).toBe(4)
  })

  it('yalnızca hafta sonu içeren aralık için 0 döner', () => {
    expect(countBusinessDays('2026-11-28', '2026-11-29')).toBe(0)
  })

  it('ters aralık için 0 döner', () => {
    expect(countBusinessDays('2026-11-05', '2026-11-03')).toBe(0)
  })

  it('hafta sonunu tanır ve gün ekler', () => {
    expect(isWeekend('2026-11-29')).toBe(true)
    expect(isWeekend('2026-11-26')).toBe(false)
    expect(addDays('2026-11-30', 2)).toBe('2026-12-02')
  })

  it('parse ve toISO birbirinin tersidir', () => {
    expect(toISODate(parseISODate('2026-02-28'))).toBe('2026-02-28')
  })
})

import { describe, expect, it } from 'vitest'
import { employees, faqs, leaveHistory, overtime, policies } from '.'
import { countBusinessDays } from '../lib/dates'

const REQUIRED_SECTIONS: Record<string, string[]> = {
  'izin-politikasi': ['yillik-izin-haklari', 'basvuru-sureci', 'mazeret-izni', 'hastalik-izni'],
  'fazla-mesai': ['tanim', 'onay', 'ucretlendirme'],
  'uzaktan-calisma': ['hibrit-model', 'kosullar', 'ekipman'],
  oryantasyon: ['ilk-hafta'],
  bordro: ['odeme-gunu'],
}

describe('mock veriler', () => {
  it('5 çalışan, 8–10 politika ve en az 20 SSS içerir', () => {
    expect(employees).toHaveLength(5)
    expect(policies.length).toBeGreaterThanOrEqual(8)
    expect(policies.length).toBeLessThanOrEqual(10)
    expect(faqs.length).toBeGreaterThanOrEqual(20)
  })

  it('her izin kaydının gün sayısı iş günü sayımıyla tutarlıdır', () => {
    for (const r of leaveHistory) {
      expect(r.days, r.id).toBe(countBusinessDays(r.startDate, r.endDate))
    }
  })

  it("Can'ın hiç izin kaydı yoktur ve kimsenin 5'ten fazla kaydı yoktur", () => {
    expect(leaveHistory.filter((r) => r.employeeId === 'emp-can')).toHaveLength(0)
    for (const e of employees) {
      expect(leaveHistory.filter((r) => r.employeeId === e.id).length).toBeLessThanOrEqual(5)
    }
  })

  it('her çalışan için son 3 ayın mesai kaydı vardır', () => {
    for (const e of employees) {
      expect(overtime.filter((o) => o.employeeId === e.id).map((o) => o.month)).toEqual([
        '2026-09', '2026-10', '2026-11',
      ])
    }
  })

  it('motorun başvurduğu bölümler mevcuttur', () => {
    for (const [policyId, sectionIds] of Object.entries(REQUIRED_SECTIONS)) {
      const p = policies.find((x) => x.id === policyId)
      expect(p, policyId).toBeDefined()
      for (const s of sectionIds) expect(p!.sections.map((x) => x.id), `${policyId}/${s}`).toContain(s)
    }
  })

  it('politika metinleri bilinmeyen soru testlerinin kelimelerini içermez', () => {
    for (const p of policies) {
      const text = [p.title, p.summary, ...p.sections.flatMap((s) => [s.heading, s.body])]
        .join(' ')
        .toLocaleLowerCase('tr-TR')
      expect(text, p.id).not.toMatch(/hisse|senet|borsa|fiyat|pizza/)
    }
  })

  it('tüm SSS kaynak referansları var olan bölümlere işaret eder', () => {
    for (const f of faqs) {
      if (!f.policyRef) continue
      const p = policies.find((x) => x.id === f.policyRef!.policyId)
      expect(p?.sections.some((s) => s.id === f.policyRef!.sectionId), f.id).toBe(true)
    }
  })
})

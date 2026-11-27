import { describe, expect, it } from 'vitest'
import { faqs, policies } from '../mocks'
import type { FaqItem } from '../types'
import { buildIndex, search } from './search'

const idx = buildIndex(policies, faqs)

function topPolicy(q: string): string | undefined {
  const hit = search(idx, q)[0]
  if (!hit) return undefined
  if (hit.kind === 'section') return hit.policyId
  return faqs.find((f) => f.id === hit.faqId)?.policyRef?.policyId
}

describe('search', () => {
  it.each([
    ['Uzaktan çalışabilir miyim?', 'uzaktan-calisma'],
    ['Kıyafet kuralları neler?', 'kiyafet'],
    ['Harcırah ne kadar?', 'masraf-harcirah'],
    ['Yemek kartına ne kadar yükleniyor?', 'yan-haklar'],
    ['Disiplin cezası nasıl verilir?', 'disiplin-etik'],
  ])('"%s" sorusunda en iyi sonuç %s dokümanıdır', (q, policyId) => {
    expect(topPolicy(q)).toBe(policyId)
  })

  it('ilgisiz sorularda sonuç döndürmez', () => {
    expect(search(idx, 'Şirketin hisse senedi fiyatı ne?')).toEqual([])
    expect(search(idx, 'En iyi pizza nerede yenir?')).toEqual([])
  })

  it('yalnızca "şirket" gibi genel kelimelerle ya da türetilmiş öneklerle eşleşmez', () => {
    expect(search(idx, 'Şirketin adresi nedir?')).toEqual([])
  })

  it('boş sorguda sonuç döndürmez', () => {
    expect(search(idx, '')).toEqual([])
    expect(search(idx, '   ?!')).toEqual([])
  })

  it('sonradan eklenen SSS anında aranabilir', () => {
    const custom: FaqItem = {
      id: 'c1',
      question: 'Otopark kartı nasıl alınır?',
      answer: 'Resepsiyondan başvuru formu ile alınır.',
      keywords: ['otopark', 'park yeri'],
      custom: true,
    }
    const idx2 = buildIndex(policies, [...faqs, custom])
    expect(search(idx2, 'otoparka nasıl başvururum')[0]?.faqId).toBe('c1')
  })

  it('sonuçları skora göre azalan sırada ve en fazla limit kadar döner', () => {
    const hits = search(idx, 'izin', 3)
    expect(hits.length).toBeLessThanOrEqual(3)
    for (let i = 1; i < hits.length; i++) expect(hits[i - 1].score).toBeGreaterThanOrEqual(hits[i].score)
  })
})

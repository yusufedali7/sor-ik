import { describe, expect, it } from 'vitest'
import { policies } from '../mocks'
import { filterPolicies } from './filterPolicies'

describe('filterPolicies', () => {
  it('filtre yokken tüm dokümanları döner', () => {
    expect(filterPolicies(policies, { category: 'Tümü', query: '' })).toHaveLength(9)
  })
  it('kategoriye göre filtreler', () => {
    const r = filterPolicies(policies, { category: 'Finans', query: '' })
    expect(r.length).toBeGreaterThan(0)
    expect(r.every((p) => p.category === 'Finans')).toBe(true)
  })
  it('büyük/küçük harf ve Türkçe karakterden bağımsız arar', () => {
    expect(filterPolicies(policies, { category: 'Tümü', query: 'KIYAFET' }).map((p) => p.id)).toEqual(['kiyafet'])
    expect(filterPolicies(policies, { category: 'Tümü', query: 'çalışma' })).toEqual(
      filterPolicies(policies, { category: 'Tümü', query: 'calisma' }),
    )
  })
  it('bölüm metinlerinde de arar', () => {
    expect(filterPolicies(policies, { category: 'Tümü', query: 'VPN' }).map((p) => p.id)).toContain('uzaktan-calisma')
  })
  it('eşleşme yoksa boş liste döner', () => {
    expect(filterPolicies(policies, { category: 'Tümü', query: 'zzz' })).toEqual([])
  })
})

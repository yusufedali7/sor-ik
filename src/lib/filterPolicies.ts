import { foldTurkish } from '../engine/normalize'
import type { Policy, PolicyCategory } from '../types'

export type CategoryFilter = PolicyCategory | 'Tümü'

/** Doküman listesi için kategori + serbest metin filtresi (Türkçe karakterden bağımsız). */
export function filterPolicies(policies: Policy[], opts: { category: CategoryFilter; query: string }): Policy[] {
  const q = foldTurkish(opts.query.trim())
  return policies.filter((p) => {
    if (opts.category !== 'Tümü' && p.category !== opts.category) return false
    if (!q) return true
    const haystack = foldTurkish([p.title, p.summary, ...p.sections.flatMap((s) => [s.heading, s.body])].join(' '))
    return haystack.includes(q)
  })
}

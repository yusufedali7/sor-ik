// Basit bir "RAG" geri getirme adımı: politika bölümleri ve SSS'ler üzerinde TF-IDF.
// Türkçe eklerin kaba kök bulmayla tam temizlenemediği durumlar için ("otoparka" ~ "otopark")
// önek eşleşmesi düşük ağırlıkla kabul edilir.

import type { FaqItem, Policy } from '../types'
import { analyze } from './normalize'

export type SearchDoc = {
  key: string
  kind: 'section' | 'faq'
  policyId?: string
  sectionId?: string
  faqId?: string
  terms: string[]
}

export interface SearchIndex {
  docs: SearchDoc[]
  idf: Map<string, number>
  /** Her dokümanın terim frekansları (önceden hesaplanır). */
  tf: Map<string, Map<string, number>>
}

export interface SearchHit {
  kind: 'section' | 'faq'
  key: string
  policyId?: string
  sectionId?: string
  faqId?: string
  score: number
}

/** Bu skorun altındaki sonuçlar "bilgi yok" sayılır. */
export const MIN_SCORE = 0.35
/** Sorgudaki anlamlı köklerin en az bu oranı dokümanda bulunmalı. */
export const MIN_COVERAGE = 0.5
const PREFIX_WEIGHT = 0.7
const MIN_PREFIX = 4

const repeat = (terms: string[], n: number) => Array.from({ length: n }, () => terms).flat()

export function buildIndex(policies: Policy[], faqs: FaqItem[]): SearchIndex {
  const docs: SearchDoc[] = []
  for (const p of policies) {
    for (const s of p.sections) {
      docs.push({
        key: `${p.id}#${s.id}`,
        kind: 'section',
        policyId: p.id,
        sectionId: s.id,
        terms: [...repeat(analyze(`${p.title} ${s.heading}`), 2), ...analyze(s.body)],
      })
    }
  }
  for (const f of faqs) {
    docs.push({
      key: `faq:${f.id}`,
      kind: 'faq',
      faqId: f.id,
      policyId: f.policyRef?.policyId,
      sectionId: f.policyRef?.sectionId,
      terms: [
        ...repeat(analyze(f.question), 2),
        ...repeat(analyze(f.keywords.join(' ')), 2),
        ...analyze(f.answer),
      ],
    })
  }

  const tf = new Map<string, Map<string, number>>()
  const df = new Map<string, number>()
  for (const d of docs) {
    const counts = new Map<string, number>()
    for (const t of d.terms) counts.set(t, (counts.get(t) ?? 0) + 1)
    tf.set(d.key, counts)
    for (const t of counts.keys()) df.set(t, (df.get(t) ?? 0) + 1)
  }
  const idf = new Map<string, number>()
  for (const [t, n] of df) idf.set(t, Math.log(1 + docs.length / n))
  return { docs, idf, tf }
}

/** Neredeyse her dokümanda geçen, ayırt edici olmayan kökler. */
const DOMAIN_STOPWORDS = new Set(['sirket', 'atlas', 'teknoloji', 'calisan'])

/**
 * Sorgu kökünü sözlükteki eşleşen terimlere (ağırlıklarıyla) genişletir.
 * Önek eşleşmesi yalnızca sözlük terimi sorgu kökünün öneki olduğunda geçerlidir
 * ("otoparka" → "otopark"); tersi ("adres" → "adresine") yanlış eşleşme üretir.
 */
function expand(term: string, idf: Map<string, number>): Array<[string, number]> {
  if (idf.has(term)) return [[term, 1]]
  const out: Array<[string, number]> = []
  for (const vocab of idf.keys()) {
    if (vocab.length >= MIN_PREFIX && term.startsWith(vocab)) out.push([vocab, PREFIX_WEIGHT])
  }
  return out
}

export function search(index: SearchIndex, query: string, limit = 3): SearchHit[] {
  const qTerms = [...new Set(analyze(query))].filter((t) => !DOMAIN_STOPWORDS.has(t))
  if (qTerms.length === 0) return []
  const expanded = qTerms.map((t) => expand(t, index.idf))

  const hits: SearchHit[] = []
  for (const doc of index.docs) {
    const counts = index.tf.get(doc.key)!
    let score = 0
    let matched = 0
    for (const variants of expanded) {
      let best = 0
      for (const [term, weight] of variants) {
        const n = counts.get(term)
        if (n) best = Math.max(best, (1 + Math.log(n)) * index.idf.get(term)! * weight)
      }
      if (best > 0) matched++
      score += best
    }
    if (matched === 0 || matched / qTerms.length < MIN_COVERAGE) continue
    score = score / Math.sqrt(doc.terms.length)
    if (score < MIN_SCORE) continue
    hits.push({
      kind: doc.kind,
      key: doc.key,
      policyId: doc.policyId,
      sectionId: doc.sectionId,
      faqId: doc.faqId,
      score,
    })
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, limit)
}

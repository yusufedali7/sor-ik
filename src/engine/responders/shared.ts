import type { Policy } from '../../types'
import type { Answer, AnswerPart, ContextTurn, IntentResult, AnswerRequest, SourceRef, ValueAction } from '../types'

/** Bir cevap üreticisinin çıktısı: cevap + bağlama yazılacak tur bilgisi. */
export interface ResponderOutput {
  answer: Answer
  turn?: Partial<ContextTurn>
}

export type Responder = (req: AnswerRequest, intent: IntentResult) => ResponderOutput

export const text = (t: string): AnswerPart => ({ kind: 'text', text: t })
export const value = (t: string, action: ValueAction): AnswerPart => ({ kind: 'value', text: t, action })

/** Bölüm metninin ilk N cümlesi (kaynak alıntısı ve özet için). */
export function firstSentences(body: string, n = 2): string {
  const sentences = body.replace(/\n+/g, ' ').split(/(?<=[.!?])\s+/)
  return sentences.slice(0, n).join(' ').trim()
}

export function findSection(policies: Policy[], policyId: string, sectionId: string) {
  const policy = policies.find((p) => p.id === policyId)
  const section = policy?.sections.find((s) => s.id === sectionId)
  return policy && section ? { policy, section } : undefined
}

export function sourceRef(policies: Policy[], policyId: string, sectionId: string): SourceRef | undefined {
  const found = findSection(policies, policyId, sectionId)
  if (!found) return undefined
  return {
    policyId,
    sectionId,
    policyTitle: found.policy.title,
    sectionHeading: found.section.heading,
    excerpt: firstSentences(found.section.body),
  }
}

/** Kaynağı olan cevaplar için standart kaynak + "Dokümanı aç" aksiyonu. */
export function withSource(policies: Policy[], policyId: string, sectionId: string) {
  const src = sourceRef(policies, policyId, sectionId)
  return src
    ? { sources: [src], actions: [{ type: 'openDocument' as const, policyId, sectionId }] }
    : { sources: [], actions: [] }
}

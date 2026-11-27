// Doküman tabanlı cevaplar: maaş günü, oryantasyon ve genel politika soruları (TF-IDF araması).
import { formatDateLongTR, fullYearsBetween } from '../../lib/dates'
import { nextPayday } from '../../lib/payday'
import type { FaqItem, Policy } from '../../types'
import { type SearchIndex, buildIndex, search } from '../search'
import { type Responder, findSection, firstSentences, text, withSource } from './shared'
import { unknownAnswer } from './smalltalk'

export const paydayAnswer: Responder = (req) => {
  const { data } = req
  const found = findSection(data.policies, 'bordro', 'odeme-gunu')
  const parts = [
    text(found ? firstSentences(found.section.body) : 'Maaşlar her ayın 15\'inde ödenir.'),
    text(` Bir sonraki maaş ödemesi: ${formatDateLongTR(nextPayday(data.today))}.`),
  ]
  return {
    answer: { intent: 'maas_gunu', parts, ...withSource(data.policies, 'bordro', 'odeme-gunu'), answered: true },
    turn: { policyId: 'bordro', sectionId: 'odeme-gunu' },
  }
}

export const orientationAnswer: Responder = (req) => {
  const { employee, data } = req
  const found = findSection(data.policies, 'oryantasyon', 'ilk-hafta')
  const items = found ? found.section.body.split('\n').filter(Boolean) : []
  const isNewHire = fullYearsBetween(employee.hireDate, data.today) < 1
  const parts = [
    text(
      isNewHire
        ? `Merhaba ${employee.firstName}, ilk haftanız için hazırlanan plan aşağıda.`
        : `${employee.firstName}, yeni başlayanlar için hazırlanan ilk hafta planı aşağıda.`,
    ),
    text(' Sorularınız için oryantasyon arkadaşınıza veya İK\'ya (dahili 1200) ulaşabilirsiniz.'),
  ]
  return {
    answer: {
      intent: 'oryantasyon',
      parts,
      card: { type: 'checklist', title: 'İlk Hafta Planı', items },
      ...withSource(data.policies, 'oryantasyon', 'ilk-hafta'),
      answered: true,
    },
    turn: { policyId: 'oryantasyon', sectionId: 'ilk-hafta' },
  }
}

// Arama dizini politika/SSS listeleri değişmedikçe yeniden kurulmaz.
let cached: { policies: Policy[]; faqs: FaqItem[]; index: SearchIndex } | undefined
function indexFor(policies: Policy[], faqs: FaqItem[]): SearchIndex {
  if (!cached || cached.policies !== policies || cached.faqs !== faqs) {
    cached = { policies, faqs, index: buildIndex(policies, faqs) }
  }
  return cached.index
}

export const policyAnswer: Responder = (req, intent) => {
  const { data, question } = req
  const hit = search(indexFor(data.policies, data.faqs), question)[0]
  if (!hit) return unknownAnswer(req, intent)

  if (hit.kind === 'faq') {
    const faq = data.faqs.find((f) => f.id === hit.faqId)!
    const src = faq.policyRef
      ? withSource(data.policies, faq.policyRef.policyId, faq.policyRef.sectionId)
      : { sources: [], actions: [] }
    return {
      answer: { intent: 'politika_sorusu', parts: [text(faq.answer)], ...src, answered: true },
      turn: faq.policyRef ?? {},
    }
  }

  const found = findSection(data.policies, hit.policyId!, hit.sectionId!)!
  return {
    answer: {
      intent: 'politika_sorusu',
      parts: [text(`${found.policy.title} dokümanına göre: ${firstSentences(found.section.body)}`)],
      ...withSource(data.policies, hit.policyId!, hit.sectionId!),
      answered: true,
    },
    turn: { policyId: hit.policyId, sectionId: hit.sectionId },
  }
}

import { foldTurkish } from '../normalize'
import { type Responder, findSection, firstSentences, text, value, withSource } from './shared'

export const overtimeAnswer: Responder = (req) => {
  const { employee, data, question } = req
  const months = data.overtime.filter((o) => o.employeeId === employee.id)
  const totalHours = months.reduce((n, m) => n + m.hours, 0)
  const breakdown = months.map((m) => `${m.label}: ${m.hours}`).join(', ')

  // Soruya göre ilgili yönetmelik bölümü: onay soruluyorsa onay süreci, aksi halde ücretlendirme.
  const sectionId = foldTurkish(question).includes('onay') ? 'onay' : 'ucretlendirme'
  const found = findSection(data.policies, 'fazla-mesai', sectionId)

  const parts = [
    text('Son 3 ayda toplam '),
    value(`${totalHours} saat`, { type: 'openOvertimeDetail' }),
    text(` fazla mesai yaptınız (${breakdown} saat).`),
  ]
  const unpaid = months.filter((m) => !m.paid && m.hours > 0)
  if (unpaid.length) {
    parts.push(text(` ${unpaid.map((m) => `${m.label} ayındaki ${m.hours} saatlik`).join(', ')} mesainiz bir sonraki bordroya yansıyacak.`))
  }
  if (found) {
    parts.push(text(`\n\n${found.policy.title}'ne göre: ${firstSentences(found.section.body)}`))
  }

  const src = withSource(data.policies, 'fazla-mesai', sectionId)
  return {
    answer: {
      intent: 'mesai',
      parts,
      card: { type: 'overtime', months, totalHours },
      ...src,
      answered: true,
    },
    turn: { policyId: 'fazla-mesai', sectionId },
  }
}

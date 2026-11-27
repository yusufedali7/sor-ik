import { foldTurkish } from '../normalize'
import { type Responder, text } from './shared'

export const UNKNOWN_TEXT =
  'Bu konuda dokümanlarda bilgi bulamadım. Yanlış bilgi vermemek için tahmin yürütmüyorum; ' +
  'isterseniz sorunuzu İK ekibine iletebilirim.'

export const greetingAnswer: Responder = (req) => {
  const name = req.employee.firstName
  const folded = foldTurkish(req.question)
  const thanks = folded.includes('tesekkur') || folded.includes('sagol')
  const message = thanks
    ? `Rica ederim ${name}! Başka bir sorunuz olursa buradayım.`
    : `Merhaba ${name}! Ben Sor İK, Atlas Teknoloji'nin İK asistanıyım. ` +
      'İzin bakiyeniz, fazla mesainiz, maaş günü, şirket politikaları ve oryantasyon hakkındaki sorularınızı yanıtlayabilirim.'
  return {
    answer: { intent: 'selamlama', parts: [text(message)], sources: [], actions: [], answered: true },
  }
}

export const unknownAnswer: Responder = () => ({
  answer: {
    intent: 'bilinmeyen',
    parts: [text(UNKNOWN_TEXT)],
    sources: [],
    actions: [{ type: 'createTicket' }],
    answered: false,
  },
})

// Motorun giriş noktası: saf fonksiyon. Aynı girdi her zaman aynı cevabı ve yeni bağlamı üretir.
import { pushTurn } from './context'
import { detectIntent } from './intent'
import { paydayAnswer, orientationAnswer, policyAnswer } from './responders/documents'
import { lastLeave, leaveApplication, leaveBalance } from './responders/leave'
import { overtimeAnswer } from './responders/overtime'
import type { Responder } from './responders/shared'
import { greetingAnswer, unknownAnswer } from './responders/smalltalk'
import type { Answer, AnswerRequest, AnswerResult, Intent } from './types'

const RESPONDERS: Record<Intent, Responder> = {
  izin_bakiyesi: leaveBalance,
  son_izin: lastLeave,
  izin_basvurusu: leaveApplication,
  mesai: overtimeAnswer,
  politika_sorusu: policyAnswer,
  oryantasyon: orientationAnswer,
  maas_gunu: paydayAnswer,
  selamlama: greetingAnswer,
  bilinmeyen: unknownAnswer,
}

export function generateAnswer(req: AnswerRequest): AnswerResult {
  const intent = detectIntent(req.question, req.context)
  const { answer, turn } = RESPONDERS[intent.intent](req, intent)
  const context = pushTurn(req.context, { ...turn, question: req.question, intent: answer.intent })
  return { answer, context }
}

export function answerToPlainText(answer: Answer): string {
  return answer.parts.map((p) => p.text).join('')
}

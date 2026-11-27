// Niyet tespiti: katlanmış (folded) token'lar üzerinde önek eşleşmeli anahtar kelime kuralları.
// Kurallar öncelik sırasıyla denenir; hiçbiri tutmazsa bağlamdan takip sorusu çözülür,
// o da olmazsa soru politika aramasına bırakılır (arama boş dönerse cevap "bilinmeyen" olur).

import type { LeaveType } from '../types'
import { lastTurn } from './context'
import { STOPWORDS, tokenize } from './normalize'
import type { ConversationContext, Intent, IntentResult } from './types'

const LEAVE_INTENTS: Intent[] = ['izin_bakiyesi', 'son_izin', 'izin_basvurusu']
const GREETINGS = ['merhaba', 'selam', 'gunaydin', 'naber', 'tesekkur', 'sagol', 'hey', 'mrb', 'slm']
const FOLLOW_UP_MARKERS = new Set(['peki', 'ya', 'o', 'bu', 'onu', 'bunu'])

class Signals {
  readonly text: string
  readonly content: string[]
  constructor(readonly tokens: string[]) {
    this.text = ` ${tokens.join(' ')} `
    this.content = tokens.filter((t) => !STOPWORDS.has(t))
  }
  /** Herhangi bir token bu önekle başlıyor mu? */
  has(...prefixes: string[]) {
    return this.tokens.some((t) => prefixes.some((p) => t.startsWith(p)))
  }
  /** Kelime sınırından başlayan ifade geçiyor mu? ("ilk hafta" → "ilk haftamda") */
  phrase(...phrases: string[]) {
    return phrases.some((p) => this.text.includes(` ${p}`))
  }
}

function detectLeaveType(s: Signals): LeaveType | undefined {
  if (s.has('mazeret')) return 'mazeret'
  if (s.has('hastalik', 'rapor')) return 'hastalik'
  if (s.has('ucretsiz')) return 'ucretsiz'
  if (s.has('yillik')) return 'yillik'
  return undefined
}

export function detectIntent(question: string, ctx: ConversationContext): IntentResult {
  const s = new Signals(tokenize(question))
  const last = lastTurn(ctx)
  const lastIsLeave = !!last && LEAVE_INTENTS.includes(last.intent)
  const leaveType = detectLeaveType(s)
  const withType = (intent: Intent, followUp = false): IntentResult =>
    leaveType ? { intent, leaveType, followUp } : { intent, followUp }

  if (s.tokens.length === 0) return { intent: 'politika_sorusu', followUp: false }

  const leaveTopic = s.has('izin', 'izn', 'tatil') || !!leaveType
  // "iznim", "izinlerim", "iznimi" gibi birinci tekil iyelik → kişisel soru
  const personalLeave = s.tokens.some((t) => /^(izn|izin).*(im|imi|imiz)$/.test(t)) || s.has('benim')
  const timeSignal =
    s.phrase('en son') || s.tokens.includes('son') || s.has('sonuncu', 'gecmis') ||
    (s.phrase('ne zaman') && s.has('kullan', 'ald', 'cik'))
  const statusSignal = s.has('onay', 'durum', 'reddedil') || s.phrase('kabul edil')

  // 1) Maaş günü
  if (
    s.has('maas', 'bordro') &&
    (s.has('yat', 'gun', 'odeme', 'odenir', 'odeni', 'tarih') || s.phrase('ne zaman'))
  ) {
    return { intent: 'maas_gunu', followUp: false }
  }

  // 2) Oryantasyon
  if (s.has('oryantasyon', 'onboarding') || s.phrase('ilk hafta', 'ilk gun', 'yeni basla', 'ise yeni')) {
    return { intent: 'oryantasyon', followUp: false }
  }

  // 3) Fazla mesai
  if (s.has('mesai', 'overtime')) return { intent: 'mesai', followUp: false }

  // 4) Kişisel durum sorusu ("Son iznim onaylandı mı?", "Talebim reddedildi mi?")
  //    Zaman/iyelik kelimeleri içerse de soru, talebin durumunu sorar.
  if (statusSignal && (personalLeave || timeSignal || s.has('talebim'))) {
    return { intent: 'son_izin', focus: 'status', followUp: lastIsLeave }
  }

  // 4b) İzin başvurusu
  if (leaveTopic && (s.has('talep', 'basvur', 'olustur', 'iste', 'girmek', 'girmeli') || s.phrase('nasil al'))) {
    return withType('izin_basvurusu')
  }

  // 5) Son kullanılan izin
  if (timeSignal && (leaveTopic || s.has('kullan', 'ald'))) {
    return withType('son_izin', !leaveTopic && lastIsLeave)
  }

  // 6) Kısa durum sorusu ("Onaylandı mı?")
  if (statusSignal && s.content.length <= 3) {
    return { intent: 'son_izin', focus: 'status', followUp: lastIsLeave }
  }

  // 7) İzin bakiyesi
  if (
    leaveTopic &&
    (s.has('kalan', 'kaldi', 'bakiye', 'hak') || (personalLeave && (s.phrase('ne kadar', 'kac'))))
  ) {
    return withType('izin_bakiyesi')
  }

  // 8) Takip soruları: "Ya mazeret iznim?", "Peki geçen ay?"
  if (last && last.intent !== 'bilinmeyen' && last.intent !== 'selamlama') {
    const shortQuestion = s.content.length <= 3
    if (leaveType && lastIsLeave && shortQuestion) {
      return { intent: last.intent === 'izin_basvurusu' ? 'izin_bakiyesi' : last.intent, leaveType, followUp: true }
    }
    if (shortQuestion && s.tokens.some((t) => FOLLOW_UP_MARKERS.has(t)) && last.intent !== 'politika_sorusu') {
      return { intent: last.intent, ...(leaveType ? { leaveType } : {}), followUp: true }
    }
  }

  // 9) Selamlama (yalnızca başka bir istek yoksa)
  if (s.has(...GREETINGS) || s.phrase('iyi gunler', 'iyi aksamlar', 'kolay gelsin')) {
    return { intent: 'selamlama', followUp: false }
  }

  // 10) Geriye kalan her şey: dokümanlarda ara
  return { intent: 'politika_sorusu', followUp: false }
}

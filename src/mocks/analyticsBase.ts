// Yönetim paneli için sahte geçmiş analitik verisi. Oturumda sorulan gerçek sorular
// (localStorage `sorik.questionLog`) bunların üzerine eklenir.
import { addDays, parseISODate } from '../lib/dates'
import { TODAY } from './today'

export interface CountRow {
  question: string
  count: number
}

export const baseQuestionCounts: CountRow[] = [
  { question: 'Kalan iznim ne kadar?', count: 142 },
  { question: 'Maaşlar ne zaman yatıyor?', count: 118 },
  { question: 'İzin nasıl talep ederim?', count: 96 },
  { question: 'Fazla mesai nasıl ödeniyor?', count: 81 },
  { question: 'Uzaktan çalışma kuralları neler?', count: 77 },
  { question: 'Yemek kartına ne kadar yükleniyor?', count: 64 },
  { question: 'Özel sağlık sigortası var mı?', count: 52 },
  { question: 'Bordromu nereden görebilirim?', count: 47 },
  { question: 'Günlük harcırah ne kadar?', count: 39 },
  { question: 'İlk haftamda ne yapacağım?', count: 33 },
  { question: 'Evlilik izni kaç gün?', count: 21 },
  { question: 'Ofise kot pantolonla gelebilir miyim?', count: 18 },
]

export const baseUnanswered: CountRow[] = [
  { question: 'Otopark kartı nasıl alınır?', count: 9 },
  { question: 'Kreş desteği var mı?', count: 6 },
  { question: 'Yıl sonu primi ne zaman ödenir?', count: 5 },
  { question: 'Şirket araç politikası nedir?', count: 3 },
]

const WEEKLY = [118, 131, 126, 149, 142, 160, 171, 96]

/** Son 8 hafta (Pazartesi başlangıçlı); son hafta henüz bitmediği için daha düşük. */
export const baseWeekly: Array<{ weekStart: string; count: number }> = (() => {
  const day = parseISODate(TODAY).getUTCDay()
  const monday = addDays(TODAY, -((day + 6) % 7))
  return WEEKLY.map((count, i) => ({ weekStart: addDays(monday, -7 * (WEEKLY.length - 1 - i)), count }))
})()

export const baseFeedback = { up: 412, down: 58 }

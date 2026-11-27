// Yönetim paneli metrikleri: sahte taban veri + bu tarayıcıdaki oturum verisi.
import { foldTurkish } from '../engine/normalize'
import type { CountRow } from '../mocks/analyticsBase'
import type { Feedback, QuestionLogEntry } from '../types'
import { addDays, parseISODate } from './dates'

const MONTHS_SHORT = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara']

/** "Kalan iznim ne kadar?" ile "kalan İZNİM ne kadar" aynı soru sayılır. */
export function questionKey(q: string): string {
  return foldTurkish(q).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim()
}

function mergeCounts(base: CountRow[], extra: string[]): CountRow[] {
  const map = new Map<string, CountRow>()
  for (const row of base) map.set(questionKey(row.question), { ...row })
  for (const q of extra) {
    const key = questionKey(q)
    if (!key) continue
    const row = map.get(key)
    if (row) row.count++
    else map.set(key, { question: q, count: 1 })
  }
  return [...map.values()].sort((a, b) => b.count - a.count)
}

export function topQuestions(log: QuestionLogEntry[], base: CountRow[], limit = 10): CountRow[] {
  return mergeCounts(base, log.map((e) => e.question)).slice(0, limit)
}

export function unansweredQuestions(log: QuestionLogEntry[], base: CountRow[]): CountRow[] {
  return mergeCounts(base, log.filter((e) => !e.answered).map((e) => e.question))
}

export function likeRatio(feedback: Record<string, Feedback>, base: { up: number; down: number }) {
  const votes = Object.values(feedback)
  const up = base.up + votes.filter((f) => f.rating === 'up').length
  const down = base.down + votes.filter((f) => f.rating === 'down').length
  return { up, down, ratio: up + down === 0 ? 0 : up / (up + down) }
}

function mondayOf(iso: string): string {
  const day = parseISODate(iso).getUTCDay()
  return addDays(iso, -((day + 6) % 7))
}

export function weeklyCounts(
  log: QuestionLogEntry[],
  base: Array<{ weekStart: string; count: number }>,
  today: string,
  weeks = 8,
) {
  const last = mondayOf(today)
  return Array.from({ length: weeks }, (_, i) => {
    const weekStart = addDays(last, -7 * (weeks - 1 - i))
    const weekEnd = addDays(weekStart, 6)
    const session = log.filter((e) => {
      const d = e.at.slice(0, 10)
      return d >= weekStart && d <= weekEnd
    }).length
    const baseCount = base.find((b) => b.weekStart === weekStart)?.count ?? 0
    const d = parseISODate(weekStart)
    return {
      weekStart,
      label: `${d.getUTCDate()} ${MONTHS_SHORT[d.getUTCMonth()]}`,
      count: baseCount + session,
      session,
    }
  })
}

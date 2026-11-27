import { describe, expect, it } from 'vitest'
import { baseQuestionCounts, baseUnanswered, baseWeekly } from '../mocks/analyticsBase'
import { TODAY } from '../mocks/today'
import type { Feedback, QuestionLogEntry } from '../types'
import { likeRatio, topQuestions, unansweredQuestions, weeklyCounts } from './analytics'

const log = (question: string, answered = true, at = `${TODAY}T10:00:00.000Z`): QuestionLogEntry => ({
  id: question + at,
  employeeId: 'emp-elif',
  question,
  intent: answered ? 'izin_bakiyesi' : 'bilinmeyen',
  answered,
  at,
})

describe('topQuestions', () => {
  it('oturum verisi yoksa taban verinin ilk 10unu sıralı döner', () => {
    const r = topQuestions([], baseQuestionCounts)
    expect(r).toHaveLength(10)
    for (let i = 1; i < r.length; i++) expect(r[i - 1].count).toBeGreaterThanOrEqual(r[i].count)
  })
  it('farklı yazılmış aynı soruyu birleştirir ve tabana ekler', () => {
    const base = [{ question: 'Kalan iznim ne kadar?', count: 5 }]
    const r = topQuestions([log('Kalan iznim ne kadar?'), log('kalan İZNİM ne kadar')], base)
    expect(r[0]).toEqual({ question: 'Kalan iznim ne kadar?', count: 7 })
  })
})

describe('unansweredQuestions', () => {
  it('yalnızca cevaplanamayanları sayar', () => {
    const r = unansweredQuestions([log('Hisse senedi?', false), log('Kalan iznim?', true)], [])
    expect(r).toEqual([{ question: 'Hisse senedi?', count: 1 }])
  })
  it('taban veriyle birleştirir', () => {
    expect(unansweredQuestions([], baseUnanswered).length).toBe(baseUnanswered.length)
  })
})

describe('likeRatio', () => {
  it('hiç oy yoksa oran 0dır', () => {
    expect(likeRatio({}, { up: 0, down: 0 }).ratio).toBe(0)
  })
  it('oturum oylarını tabana ekler, oy kaldırılmışları saymaz', () => {
    const fb: Record<string, Feedback> = {
      a: { rating: 'up', question: 'x', at: TODAY },
      b: { rating: null, question: 'y', at: TODAY },
    }
    const r = likeRatio(fb, { up: 30, down: 10 })
    expect(r).toMatchObject({ up: 31, down: 10 })
    expect(r.ratio).toBeCloseTo(31 / 41)
  })
})

describe('weeklyCounts', () => {
  it('Pazartesi başlangıçlı son 8 haftayı döner', () => {
    const r = weeklyCounts([], baseWeekly, TODAY)
    expect(r).toHaveLength(8)
    expect(r.at(-1)!.weekStart).toBe('2026-11-23')
    expect(r[0].weekStart).toBe('2026-10-05')
  })
  it('bugünkü soru son haftayı bir artırır ve oturum payı ayrıca tutulur', () => {
    const before = weeklyCounts([], baseWeekly, TODAY).at(-1)!
    const after = weeklyCounts([log('a')], baseWeekly, TODAY).at(-1)!
    expect(after.count).toBe(before.count + 1)
    expect(after.session).toBe(1)
  })
})

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { faqs, getEmployee, leaveHistory, overtime, policies, TODAY } from '../mocks'
import { EMPTY_CONTEXT } from './context'
import { generateAnswer } from './generateAnswer'
import { MockAnswerProvider } from './provider'
import type { AnswerRequest } from './types'

const req: AnswerRequest = {
  question: 'Kalan yıllık iznim ne kadar?',
  employee: getEmployee('emp-elif')!,
  context: EMPTY_CONTEXT,
  data: { leaveHistory, overtime, policies, faqs, today: TODAY },
}

describe('MockAnswerProvider', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  async function settledAfter(provider: MockAnswerProvider, ms: number) {
    let done = false
    const p = provider.answer(req).then((r) => ((done = true), r))
    await vi.advanceTimersByTimeAsync(ms)
    return { done, p }
  }

  it('en az 600 ms bekler', async () => {
    const provider = new MockAnswerProvider({ random: () => 0 })
    expect((await settledAfter(provider, 599)).done).toBe(false)
    const { done } = await settledAfter(new MockAnswerProvider({ random: () => 0 }), 600)
    expect(done).toBe(true)
  })

  it('en fazla 1200 ms bekler', async () => {
    const { done } = await settledAfter(new MockAnswerProvider({ random: () => 0.999 }), 1200)
    expect(done).toBe(true)
  })

  it('saf motorla aynı sonucu döner', async () => {
    const { p } = await settledAfter(new MockAnswerProvider({ random: () => 0.5 }), 1200)
    expect(await p).toEqual(generateAnswer(req))
  })
})

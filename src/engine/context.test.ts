import { describe, expect, it } from 'vitest'
import { EMPTY_CONTEXT, lastTurn, pushTurn } from './context'

describe('context', () => {
  it('en fazla son 3 turu tutar', () => {
    let ctx = EMPTY_CONTEXT
    for (const q of ['1', '2', '3', '4']) ctx = pushTurn(ctx, { question: q, intent: 'selamlama' })
    expect(ctx.turns.map((t) => t.question)).toEqual(['2', '3', '4'])
  })

  it('boş bağlamda son tur yoktur', () => {
    expect(lastTurn(EMPTY_CONTEXT)).toBeUndefined()
  })

  it('girdiyi değiştirmez', () => {
    const next = pushTurn(EMPTY_CONTEXT, { question: 'a', intent: 'mesai' })
    expect(EMPTY_CONTEXT.turns).toHaveLength(0)
    expect(lastTurn(next)?.intent).toBe('mesai')
  })
})

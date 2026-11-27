import { describe, expect, it } from 'vitest'
import { typewriterStep } from './useTypewriter'

describe('typewriterStep', () => {
  it('başlangıçta hiç karakter göstermez', () => {
    expect(typewriterStep(0, 100)).toBe(0)
  })
  it('karakter başına 14 ms ilerler', () => {
    expect(typewriterStep(140, 100)).toBe(10)
  })
  it('metnin sonunda durur', () => {
    expect(typewriterStep(10_000, 100)).toBe(100)
  })
  it('uzun metinleri en fazla 2500 ms sürecek şekilde hızlandırır', () => {
    expect(typewriterStep(1250, 1000)).toBe(500)
    expect(typewriterStep(2500, 1000)).toBe(1000)
  })
})

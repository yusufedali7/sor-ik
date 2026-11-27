import { generateAnswer } from './generateAnswer'
import type { AnswerProvider, AnswerRequest, AnswerResult } from './types'

export interface MockProviderOptions {
  minDelayMs?: number
  maxDelayMs?: number
  /** Testlerde gecikmeyi sabitlemek için enjekte edilebilir. */
  random?: () => number
}

/** "Düşünüyormuş gibi" 600–1200 ms bekleyip kural tabanlı motorla cevap veren sağlayıcı. */
export class MockAnswerProvider implements AnswerProvider {
  readonly name = 'mock-kural-tabanli'
  private readonly min: number
  private readonly max: number
  private readonly random: () => number

  constructor(opts: MockProviderOptions = {}) {
    this.min = opts.minDelayMs ?? 600
    this.max = opts.maxDelayMs ?? 1200
    this.random = opts.random ?? Math.random
  }

  answer(req: AnswerRequest): Promise<AnswerResult> {
    const delay = this.min + this.random() * (this.max - this.min)
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        try {
          resolve(generateAnswer(req))
        } catch (err) {
          reject(err)
        }
      }, delay)
    })
  }
}

import { describe, expect, it } from 'vitest'
import { createTicketNumber } from './ticket'

describe('createTicketNumber', () => {
  it('ilk talep için yıl ve başlangıç numarasını kullanır', () => {
    expect(createTicketNumber(0, '2026-11-26')).toBe('IK-2026-1043')
  })
  it('mevcut talep sayısına göre artar', () => {
    expect(createTicketNumber(5, '2026-11-26')).toBe('IK-2026-1048')
  })
})

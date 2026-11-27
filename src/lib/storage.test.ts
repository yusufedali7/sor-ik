// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { readStorage, writeStorage } from './storage'

afterEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})

describe('storage', () => {
  it('anahtar yoksa varsayılanı döner', () => {
    expect(readStorage('yok', { a: 1 })).toEqual({ a: 1 })
  })

  it('bozuk JSON durumunda varsayılanı döner', () => {
    localStorage.setItem('sorik.x', '{bozuk')
    expect(readStorage('x', [])).toEqual([])
  })

  it('sorik. önekiyle yazar ve geri okur', () => {
    writeStorage('feedback', { m1: 'up' })
    expect(localStorage.getItem('sorik.feedback')).toBe('{"m1":"up"}')
    expect(readStorage('feedback', {})).toEqual({ m1: 'up' })
  })

  it('localStorage erişimi hata verirse varsayılana düşer ve yazarken çökmez', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceeded')
    })
    expect(readStorage('theme', 'light')).toBe('light')
    expect(() => writeStorage('theme', 'dark')).not.toThrow()
  })
})

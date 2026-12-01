// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { navIndexFor } from '../components/layout/nav'
import { shouldIgnoreSwipeStart, swipeTarget } from './swipe'

describe('swipeTarget', () => {
  it('sola kaydırma sonraki sekmeye geçer', () => {
    expect(swipeTarget({ dx: -80, dy: 10, dt: 300 }, 0, 5)).toBe(1)
  })
  it('sağa kaydırma önceki sekmeye geçer', () => {
    expect(swipeTarget({ dx: 80, dy: 10, dt: 300 }, 1, 5)).toBe(0)
  })
  it('uçlarda döngü yapmaz', () => {
    expect(swipeTarget({ dx: 80, dy: 0, dt: 300 }, 0, 5)).toBeNull()
    expect(swipeTarget({ dx: -80, dy: 0, dt: 300 }, 4, 5)).toBeNull()
  })
  it('eşik altındaki hareketi yok sayar', () => {
    expect(swipeTarget({ dx: -60, dy: 0, dt: 300 }, 1, 5)).toBeNull()
  })
  it('dikey ağırlıklı hareketi (sayfa kaydırma) yok sayar', () => {
    expect(swipeTarget({ dx: -80, dy: 50, dt: 300 }, 1, 5)).toBeNull()
  })
  it('yavaş sürüklemeyi yok sayar', () => {
    expect(swipeTarget({ dx: -80, dy: 0, dt: 900 }, 1, 5)).toBeNull()
  })
  it('bilinmeyen sayfada geçiş yapmaz', () => {
    expect(swipeTarget({ dx: -80, dy: 0, dt: 300 }, -1, 5)).toBeNull()
  })
})

describe('navIndexFor', () => {
  it('alt sayfaları ait oldukları sekmeye eşler', () => {
    expect(navIndexFor('/')).toBe(0)
    expect(navIndexFor('/asistan')).toBe(1)
    expect(navIndexFor('/dokumanlar/bordro')).toBe(3)
    expect(navIndexFor('/yok')).toBe(-1)
  })
})

describe('shouldIgnoreSwipeStart', () => {
  function mount(html: string) {
    document.body.innerHTML = html
    return document.getElementById('t')
  }
  it('form alanlarında kaydırmayı yok sayar', () => {
    expect(shouldIgnoreSwipeStart(mount('<input id="t" />'))).toBe(true)
    expect(shouldIgnoreSwipeStart(mount('<textarea id="t"></textarea>'))).toBe(true)
    expect(shouldIgnoreSwipeStart(mount('<select id="t"></select>'))).toBe(true)
  })
  it('işaretli ya da yatay kaydırılabilir kaplarda yok sayar', () => {
    expect(shouldIgnoreSwipeStart(mount('<div data-no-swipe><span id="t"></span></div>'))).toBe(true)
    expect(shouldIgnoreSwipeStart(mount('<div class="overflow-x-auto"><table><tr><td id="t"></td></tr></table></div>'))).toBe(true)
  })
  it('açık pencere içinde yok sayar', () => {
    expect(shouldIgnoreSwipeStart(mount('<dialog open><p id="t"></p></dialog>'))).toBe(true)
  })
  it('düz içerikte kaydırmaya izin verir', () => {
    expect(shouldIgnoreSwipeStart(mount('<div><p id="t">metin</p></div>'))).toBe(false)
    expect(shouldIgnoreSwipeStart(null)).toBe(false)
  })
})

// Sayfalar arası kaydırma kararı (saf fonksiyonlar). Dokunma olaylarını useSwipeNavigation toplar.

export const SWIPE_MIN_DX = 70
export const SWIPE_MAX_MS = 700
/** Yatay hareket dikeyin en az bu katı olmalı; yoksa kullanıcı sayfayı aşağı kaydırıyordur. */
export const SWIPE_RATIO = 2

export function swipeTarget(g: { dx: number; dy: number; dt: number }, index: number, count: number): number | null {
  if (index < 0) return null
  if (Math.abs(g.dx) < SWIPE_MIN_DX || Math.abs(g.dx) < SWIPE_RATIO * Math.abs(g.dy) || g.dt > SWIPE_MAX_MS) return null
  const next = g.dx < 0 ? index + 1 : index - 1
  return next >= 0 && next < count ? next : null
}

/** Form alanı, pencere, yatay kaydırılabilir kap ya da `data-no-swipe` içinde başlayan hareketler sayfa değiştirmez. */
export function shouldIgnoreSwipeStart(el: Element | null): boolean {
  if (!el) return false
  return el.closest('input, textarea, select, [contenteditable="true"], [data-no-swipe], dialog[open], .overflow-x-auto') !== null
}

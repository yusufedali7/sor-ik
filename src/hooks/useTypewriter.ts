import { useEffect, useState } from 'react'

export const MS_PER_CHAR = 14
export const MAX_DURATION_MS = 2500

/** Geçen süreye göre kaç karakterin görünür olacağı (uzun metinler hızlandırılır). */
export function typewriterStep(elapsedMs: number, totalChars: number): number {
  const msPerChar = Math.min(MS_PER_CHAR, MAX_DURATION_MS / Math.max(totalChars, 1))
  return Math.min(totalChars, Math.floor(elapsedMs / msPerChar))
}

function prefersReducedMotion() {
  try {
    return matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return false
  }
}

/**
 * Harf harf akış efekti. `active` false ise metnin tamamı hemen görünür.
 * Bitince `onDone` bir kez çağrılır.
 */
export function useTypewriter(totalChars: number, active: boolean, onDone?: () => void): number {
  const [shown, setShown] = useState(active && !prefersReducedMotion() ? 0 : totalChars)

  useEffect(() => {
    if (!active || prefersReducedMotion()) {
      setShown(totalChars)
      return
    }
    const start = performance.now()
    // requestAnimationFrame yerine zamanlayıcı: sekme arka plandayken de akış tamamlanır.
    const timer = setInterval(() => {
      const n = typewriterStep(performance.now() - start, totalChars)
      setShown(n)
      if (n >= totalChars) {
        clearInterval(timer)
        onDone?.()
      }
    }, 16)
    return () => clearInterval(timer)
    // onDone kasıtlı olarak bağımlılık değil: akış yalnızca metin/aktiflik değişince yeniden başlar.
  }, [totalChars, active])

  return shown
}

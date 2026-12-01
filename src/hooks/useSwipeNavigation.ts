// Mobilde içerik alanını sola/sağa çekerek sekmeler arasında geçiş.
// Karar saf `swipeTarget`'ta; burada yalnızca dokunma olayları toplanır ve içerik parmağı hafifçe izler.
import { type RefObject, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { NAV_ITEMS, navIndexFor } from '../components/layout/nav'
import { shouldIgnoreSwipeStart, swipeTarget } from '../lib/swipe'

const FOLLOW_MAX_PX = 40
const FOLLOW_DAMPING = 0.25

export type SwipeDirection = 'left' | 'right' | null

/**
 * `surface` dokunma olaylarının dinlendiği alan, `content` parmağı izleyen öğe.
 * Dönen yön, yeni sayfanın hangi taraftan kayarak gireceğini belirler.
 */
export function useSwipeNavigation(surface: RefObject<HTMLElement | null>, content: RefObject<HTMLElement | null>): SwipeDirection {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [direction, setDirection] = useState<SwipeDirection>(null)
  // Router'a göre yol (basename hariç); dinleyiciler yeniden bağlanmadan güncel kalır.
  const pathRef = useRef(pathname)
  pathRef.current = pathname

  useEffect(() => {
    const el = surface.current
    if (!el) return
    let start: { x: number; y: number; t: number } | null = null
    let horizontal = false

    const reset = () => {
      const c = content.current
      if (c) {
        c.style.transition = 'transform 160ms ease-out'
        c.style.transform = ''
      }
    }

    const onStart = (e: TouchEvent) => {
      if (e.touches.length !== 1 || shouldIgnoreSwipeStart(e.target as Element)) {
        start = null
        return
      }
      const t = e.touches[0]
      start = { x: t.clientX, y: t.clientY, t: performance.now() }
      horizontal = false
    }

    const onMove = (e: TouchEvent) => {
      if (!start) return
      const t = e.touches[0]
      const dx = t.clientX - start.x
      const dy = t.clientY - start.y
      if (!horizontal && Math.abs(dx) > 12 && Math.abs(dx) > 2 * Math.abs(dy)) horizontal = true
      const c = content.current
      if (horizontal && c) {
        c.style.transition = 'none'
        c.style.transform = `translateX(${Math.max(-FOLLOW_MAX_PX, Math.min(FOLLOW_MAX_PX, dx * FOLLOW_DAMPING))}px)`
      }
    }

    const onEnd = (e: TouchEvent) => {
      if (!start) return
      const t = e.changedTouches[0]
      const gesture = { dx: t.clientX - start.x, dy: t.clientY - start.y, dt: performance.now() - start.t }
      start = null
      reset()
      const target = swipeTarget(gesture, navIndexFor(pathRef.current), NAV_ITEMS.length)
      if (target === null) return
      setDirection(gesture.dx < 0 ? 'left' : 'right')
      navigate(NAV_ITEMS[target].to)
    }

    el.addEventListener('touchstart', onStart, { passive: true })
    el.addEventListener('touchmove', onMove, { passive: true })
    el.addEventListener('touchend', onEnd)
    el.addEventListener('touchcancel', reset)
    return () => {
      el.removeEventListener('touchstart', onStart)
      el.removeEventListener('touchmove', onMove)
      el.removeEventListener('touchend', onEnd)
      el.removeEventListener('touchcancel', reset)
    }
  }, [surface, content, navigate])

  // Menüden yapılan geçişlerde animasyon yönü sıfırlanır.
  useEffect(() => {
    const id = setTimeout(() => setDirection(null), 260)
    return () => clearTimeout(id)
  }, [pathname])

  return direction
}

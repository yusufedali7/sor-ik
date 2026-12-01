import { useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useSwipeNavigation } from '../../hooks/useSwipeNavigation'
import { MobileTabBar } from './MobileTabBar'
import { navIndexFor } from './nav'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'

export function AppLayout() {
  const mainRef = useRef<HTMLElement>(null)
  const pageRef = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()
  const direction = useSwipeNavigation(mainRef, pageRef)
  const tab = navIndexFor(pathname)

  return (
    <div className="flex h-dvh overflow-hidden overflow-x-clip">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-card px-3 py-2 text-sm font-semibold focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        İçeriğe geç
      </a>
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <main
          id="main"
          ref={mainRef}
          className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-y-contain pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0"
        >
          {/* Sekme değişince yeniden bağlanır; kaydırmayla gelindiyse ilgili yönden kayarak girer. */}
          <div
            key={tab}
            ref={pageRef}
            className={`h-full ${direction === 'left' ? 'swipe-in-left' : direction === 'right' ? 'swipe-in-right' : ''}`}
          >
            <Outlet />
          </div>
        </main>
      </div>
      <MobileTabBar />
    </div>
  )
}

import { useLocation } from 'react-router-dom'
import { AssistantAvatar } from '../ui/Avatar'
import { NAV_ITEMS } from './nav'
import { ThemeToggle } from './ThemeToggle'
import { UserSwitcher } from './UserSwitcher'

function titleFor(pathname: string) {
  const match = NAV_ITEMS.find((n) => (n.end ? pathname === n.to : pathname.startsWith(n.to)))
  return match?.label ?? 'Sor İK'
}

export function TopBar() {
  const { pathname } = useLocation()
  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-line bg-card/85 px-4 backdrop-blur md:px-8">
      <div className="flex items-center gap-2.5">
        <span className="md:hidden">
          <AssistantAvatar size="sm" />
        </span>
        <p className="text-base font-semibold tracking-tight text-ink">{titleFor(pathname)}</p>
      </div>
      <div className="flex items-center gap-1.5">
        <ThemeToggle />
        <UserSwitcher />
      </div>
    </header>
  )
}

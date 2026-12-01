import { NavLink } from 'react-router-dom'
import { NAV_ITEMS } from './nav'

export function MobileTabBar() {
  return (
    <nav
      aria-label="Ana menü"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-navy-900 pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-5">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 py-2.5 text-[10.5px] font-medium ${
                  isActive ? 'text-[#d8bd8a]' : 'text-slate-400 hover:text-white'
                }`
              }
            >
              <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

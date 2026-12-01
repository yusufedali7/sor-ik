import { NavLink } from 'react-router-dom'
import { BrandMark } from '../ui/Avatar'
import { NAV_ITEMS } from './nav'

export function Sidebar() {
  return (
    <aside className="hidden w-64 shrink-0 flex-col bg-navy-900 text-slate-300 md:flex" aria-label="Ana menü">
      <div className="flex items-center gap-3 px-6 pb-8 pt-7">
        <BrandMark />
        <div className="leading-tight">
          <p className="font-serif text-lg font-semibold tracking-tight text-white">Atlas İK</p>
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#c9a46a]">Çalışan Portalı</p>
        </div>
      </div>

      <nav className="flex-1 px-3">
        <ul className="space-y-0.5">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors focus-visible:outline-[#c9a46a] ${
                    isActive
                      ? 'bg-white/[0.06] font-semibold text-white shadow-[inset_2px_0_0_0_#c9a46a]'
                      : 'text-slate-400 hover:bg-white/[0.04] hover:text-white'
                  }`
                }
              >
                <Icon className="size-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mx-6 mb-6 border-t border-white/10 pt-4 text-[11px] leading-relaxed text-slate-500">
        <p className="font-medium text-slate-400">Atlas Teknoloji A.Ş.</p>
        <p>Demo sürümü · örnek verilerle çalışır</p>
      </div>
    </aside>
  )
}

import { NavLink } from 'react-router-dom'
import { AssistantAvatar } from '../ui/Avatar'
import { NAV_ITEMS } from './nav'

export function Sidebar() {
  return (
    <aside className="hidden w-64 shrink-0 flex-col bg-navy-900 text-slate-200 md:flex" aria-label="Ana menü">
      <div className="flex items-center gap-3 px-5 pb-6 pt-6">
        <AssistantAvatar />
        <div className="leading-tight">
          <p className="text-[15px] font-bold tracking-tight text-white">Sor İK</p>
          <p className="text-xs text-slate-400">Atlas Teknoloji</p>
        </div>
      </div>

      <nav className="flex-1 px-3">
        <ul className="space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-teal-300 ${
                    isActive
                      ? 'bg-navy-700 text-white shadow-[inset_3px_0_0_0_var(--color-teal-300)]'
                      : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                  }`
                }
              >
                <Icon className="size-[18px] shrink-0 opacity-90" aria-hidden="true" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="m-3 rounded-xl bg-navy-800/70 px-4 py-3 text-xs text-slate-400">
        <p className="font-semibold text-slate-200">Demo sürümü</p>
        <p className="mt-0.5 leading-relaxed">
          Tüm veriler örnek amaçlıdır; cevaplar kural tabanlı mock motordan gelir.
        </p>
      </div>
    </aside>
  )
}

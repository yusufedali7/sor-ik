import { BarChart3, BookOpen, CalendarDays, LayoutDashboard, MessageSquareText, type LucideIcon } from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
}

/** Sekme sırası aynı zamanda mobildeki kaydırma sırasıdır. */
export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Ana Sayfa', icon: LayoutDashboard, end: true },
  { to: '/asistan', label: 'Sor İK', icon: MessageSquareText },
  { to: '/izinlerim', label: 'İzinlerim', icon: CalendarDays },
  { to: '/dokumanlar', label: 'Dokümanlar', icon: BookOpen },
  { to: '/yonetim', label: 'Yönetim', icon: BarChart3 },
]

/** Bir yolun ait olduğu sekme (alt sayfalar dahil); eşleşme yoksa -1. */
export function navIndexFor(pathname: string): number {
  return NAV_ITEMS.findIndex((n) => (n.end ? pathname === n.to : pathname === n.to || pathname.startsWith(`${n.to}/`)))
}

import { BarChart3, CalendarDays, FileText, MessagesSquare, type LucideIcon } from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Sohbet', icon: MessagesSquare, end: true },
  { to: '/dokumanlar', label: 'Dokümanlar', icon: FileText },
  { to: '/izinlerim', label: 'İzinlerim', icon: CalendarDays },
  { to: '/yonetim', label: 'Yönetim', icon: BarChart3 },
]

import { Moon, Sun } from 'lucide-react'
import { useAppState } from '../../state/AppState'
import { IconButton } from '../ui/Button'

export function ThemeToggle() {
  const { theme, toggleTheme } = useAppState()
  const dark = theme === 'dark'
  return (
    <IconButton label={dark ? 'Açık temaya geç' : 'Koyu temaya geç'} onClick={toggleTheme}>
      {dark ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
    </IconButton>
  )
}

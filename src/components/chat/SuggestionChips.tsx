import { CalendarClock, Banknote, Home, Rocket, Timer, CalendarPlus } from 'lucide-react'

export const SUGGESTIONS = [
  { text: 'Kalan iznim ne kadar?', icon: CalendarClock },
  { text: 'Maaşlar ne zaman yatıyor?', icon: Banknote },
  { text: 'Uzaktan çalışma kuralları neler?', icon: Home },
  { text: 'İlk haftamda ne yapacağım?', icon: Rocket },
  { text: 'Fazla mesai nasıl ödeniyor?', icon: Timer },
  { text: 'İzin nasıl talep ederim?', icon: CalendarPlus },
]

export function SuggestionChips({ onPick, disabled }: { onPick(q: string): void; disabled?: boolean }) {
  return (
    <ul className="grid gap-2 sm:grid-cols-2" aria-label="Önerilen sorular">
      {SUGGESTIONS.map(({ text, icon: Icon }) => (
        <li key={text}>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onPick(text)}
            className="group flex w-full items-center gap-3 rounded-xl border border-line bg-card px-3.5 py-3 text-left text-sm font-medium text-ink shadow-card transition-all hover:-translate-y-px hover:border-brand/50 disabled:opacity-50"
          >
            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand-ink transition-colors group-hover:bg-brand group-hover:text-white dark:group-hover:text-navy-950">
              <Icon className="size-4" aria-hidden="true" />
            </span>
            {text}
          </button>
        </li>
      ))}
    </ul>
  )
}

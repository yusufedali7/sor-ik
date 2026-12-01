import type { Employee } from '../../types'
import { Avatar } from '../ui/Avatar'

export function UserBubble({ text, employee }: { text: string; employee: Employee }) {
  return (
    <article className="fade-up flex gap-3" aria-label="Sizin mesajınız">
      <Avatar initials={employee.initials} seed={employee.id} />
      <div className="min-w-0">
        <p className="mb-1 text-xs font-semibold text-muted">{employee.firstName}</p>
        <p className="inline-block max-w-full whitespace-pre-wrap break-words rounded-2xl rounded-tl-md bg-navy-800 px-4 py-2.5 text-[15px] text-white dark:bg-navy-700">
          {text}
        </p>
      </div>
    </article>
  )
}

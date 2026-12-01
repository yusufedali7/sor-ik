import type { AnswerPart, ValueAction } from '../../engine'

/**
 * Cevap metnini parçalarıyla çizer. `visibleChars` akış efekti için kaç karakterin
 * gösterileceğini belirler; tıklanabilir değerler yalnızca tamamen göründüğünde etkinleşir.
 */
export function AnswerParts({
  parts,
  visibleChars,
  onValue,
}: {
  parts: AnswerPart[]
  visibleChars: number
  onValue(action: ValueAction): void
}) {
  let budget = visibleChars
  return (
    <p className="whitespace-pre-line break-words text-[15px] leading-relaxed text-ink">
      {parts.map((part, i) => {
        if (budget <= 0) return null
        const shown = part.text.slice(0, budget)
        const complete = shown.length === part.text.length
        budget -= part.text.length
        if (part.kind === 'text') return <span key={i}>{shown}</span>
        return complete ? (
          <button
            key={i}
            type="button"
            onClick={() => onValue(part.action)}
            className="mx-0.5 inline-flex items-baseline rounded-md bg-brand-soft px-1.5 font-semibold text-brand-ink underline decoration-brand/40 decoration-dotted underline-offset-4 transition-colors hover:decoration-brand"
            title="Ayrıntıları göster"
          >
            {part.text}
          </button>
        ) : (
          <span key={i} className="font-semibold text-brand-ink">
            {shown}
          </span>
        )
      })}
    </p>
  )
}

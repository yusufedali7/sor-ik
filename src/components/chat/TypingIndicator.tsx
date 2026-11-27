export function TypingIndicator() {
  return (
    <div className="flex items-center gap-2 py-1" role="status" aria-live="polite">
      <span className="flex gap-1" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span key={i} className="typing-dot size-2 rounded-full bg-brand" style={{ animationDelay: `${i * 0.16}s` }} />
        ))}
      </span>
      <span className="text-sm text-muted">Sor İK dokümanları tarıyor…</span>
    </div>
  )
}

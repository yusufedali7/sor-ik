import { SendHorizontal } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

export function ChatInput({ onSend, disabled }: { onSend(q: string): void; disabled: boolean }) {
  const [value, setValue] = useState('')
  const ref = useRef<HTMLTextAreaElement>(null)
  const canSend = value.trim().length > 0 && !disabled

  // İçeriğe göre büyüyen metin alanı (en fazla ~5 satır).
  useEffect(() => {
    const el = ref.current
    if (!el) return
    // Boşken tek satıra dön: Chrome, yer tutucu metni de scrollHeight'a katabiliyor.
    el.style.height = 'auto'
    if (value === '') return
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`
  }, [value])

  const submit = () => {
    if (!canSend) return
    onSend(value)
    setValue('')
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
      className="flex items-end gap-2 rounded-2xl border border-line bg-card p-2 shadow-card transition-colors focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20"
    >
      <label htmlFor="chat-input" className="sr-only">
        Sorunuzu yazın
      </label>
      <textarea
        id="chat-input"
        ref={ref}
        rows={1}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault()
            submit()
          }
        }}
        placeholder="İzin, mesai, maaş ya da şirket kuralları hakkında sorun…"
        className="max-h-36 min-h-10 flex-1 resize-none bg-transparent px-2.5 py-2 text-base sm:text-[15px] text-ink placeholder:text-faint focus:outline-none"
        maxLength={500}
      />
      <button
        type="submit"
        disabled={!canSend}
        aria-label="Gönder"
        className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand text-white transition-colors hover:bg-brand-strong disabled:cursor-not-allowed disabled:bg-line disabled:text-faint dark:text-navy-950"
      >
        <SendHorizontal className="size-[18px]" aria-hidden="true" />
      </button>
    </form>
  )
}

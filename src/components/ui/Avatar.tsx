// Çalışan baş harfleri ve marka işaretleri. Süsleme yok: düz zemin, ince çerçeve, serif harf.

const TONES = [
  'bg-[#e8edf4] text-[#1e3a5f] dark:bg-[#1c2a40] dark:text-[#c7d4e8]',
  'bg-[#f1eadc] text-[#6b5230] dark:bg-[#2a2418] dark:text-[#e3c994]',
  'bg-[#ebe9f2] text-[#3f3a63] dark:bg-[#24223a] dark:text-[#cfcbe6]',
  'bg-[#e6efea] text-[#24533f] dark:bg-[#17302a] dark:text-[#b9dccb]',
  'bg-[#f3e6e4] text-[#6e3329] dark:bg-[#331d1a] dark:text-[#ebc3bc]',
]

function toneFor(seed: string) {
  let h = 0
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return TONES[h % TONES.length]
}

const SIZES = { sm: 'size-7 text-[11px]', md: 'size-9 text-xs', lg: 'size-11 text-sm' }

export function Avatar({ initials, seed, size = 'md' }: { initials: string; seed?: string; size?: keyof typeof SIZES }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold tracking-wide ${SIZES[size]} ${toneFor(seed ?? initials)}`}
    >
      {initials}
    </span>
  )
}

/** Asistan: lacivert zeminde şampanya "İK" monogramı. */
export function AssistantAvatar({ size = 'md' }: { size?: keyof typeof SIZES }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-navy-900 font-serif font-semibold text-[#d8bd8a] ring-1 ring-gold/60 ring-offset-2 ring-offset-card ${SIZES[size]}`}
    >
      İK
    </span>
  )
}

/** Atlas İK marka işareti: şampanya çerçeveli serif "A". */
export function BrandMark({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const box = size === 'sm' ? 'size-8 text-base' : 'size-10 text-xl'
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-lg border border-[#c9a46a]/70 bg-navy-950 font-serif font-semibold text-[#d8bd8a] ${box}`}
    >
      A
    </span>
  )
}

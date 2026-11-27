import { useId, useState } from 'react'

export interface BarDatum {
  label: string
  value: number
  /** Aynı çubuğun ikinci tonla gösterilen kısmı (ör. "bu oturum"). value'nun içindedir. */
  highlight?: number
  hint?: string
}

/**
 * Tek seri, tek eksenli dikey bar grafik (SVG). Çubuk uçları 4px yuvarlatılır ve
 * taban çizgisine oturur; her çubuğun üzerine gelince/odaklanınca ipucu gösterilir.
 * Ekran okuyucular için aynı veri gizli bir tablo olarak da verilir.
 */
export function BarChart({
  data,
  unit,
  title,
  height = 140,
  highlightLabel,
}: {
  data: BarDatum[]
  unit: string
  title: string
  height?: number
  highlightLabel?: string
}) {
  const [active, setActive] = useState<number | null>(null)
  const id = useId()
  const max = Math.max(1, ...data.map((d) => d.value))
  const niceMax = Math.ceil(max / 5) * 5 || 5
  const W = 100
  const slot = W / data.length
  const barW = Math.min(slot * 0.56, 14)
  const top = 18
  const plotH = height - top - 22

  return (
    <figure className="relative" aria-labelledby={`${id}-cap`}>
      <figcaption id={`${id}-cap`} className="sr-only">
        {title}
      </figcaption>
      <svg viewBox={`0 0 ${W} ${height}`} preserveAspectRatio="none" className="h-auto w-full overflow-visible" style={{ height }} aria-hidden="true">
        {[0, 0.5, 1].map((t) => (
          <line
            key={t}
            x1={0}
            x2={W}
            y1={top + plotH * (1 - t)}
            y2={top + plotH * (1 - t)}
            stroke="var(--line)"
            strokeWidth={t === 0 ? 1 : 0.6}
            strokeDasharray={t === 0 ? undefined : '1.5 1.5'}
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {data.map((d, i) => {
          const h = (d.value / niceMax) * plotH
          const hh = ((d.highlight ?? 0) / niceMax) * plotH
          const x = i * slot + (slot - barW) / 2
          const y = top + plotH - h
          return (
            <g key={d.label} opacity={active === null || active === i ? 1 : 0.55}>
              {h > 0 && <rect x={x} y={y} width={barW} height={h} rx={1.6} fill="var(--chart-1)" />}
              {hh > 0 && (
                <rect x={x} y={top + plotH - hh} width={barW} height={Math.max(0, hh - 0.8)} rx={1.6} fill="var(--chart-2)" />
              )}
            </g>
          )
        })}
      </svg>

      {/* Etiketler ve görünmez geniş hit alanları HTML katmanında: metin SVG ölçeklemesinden etkilenmez. */}
      <div className="absolute inset-0 flex">
        {data.map((d, i) => (
          <button
            key={d.label}
            type="button"
            className="group relative flex h-full flex-1 flex-col items-center justify-end rounded-md focus-visible:outline-offset-0"
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
            onFocus={() => setActive(i)}
            onBlur={() => setActive(null)}
            aria-label={`${d.label}: ${d.value} ${unit}${d.hint ? `, ${d.hint}` : ''}`}
          >
            {data.length <= 6 && (
              <span
                className="absolute text-[11px] font-semibold text-ink"
                style={{ top: top + plotH - (d.value / niceMax) * plotH - 16 }}
              >
                {d.value}
              </span>
            )}
            <span className="pb-0.5 text-[11px] text-muted">{d.label}</span>
            {active === i && (
              <span
                role="tooltip"
                className="pointer-events-none absolute bottom-full z-10 mb-1 whitespace-nowrap rounded-lg border border-line bg-card px-2.5 py-1.5 text-xs text-ink shadow-lg"
              >
                <b className="font-semibold">{d.value} {unit}</b>
                {d.highlight ? <span className="text-muted"> · {highlightLabel}: {d.highlight}</span> : null}
                {d.hint ? <span className="block text-muted">{d.hint}</span> : null}
              </span>
            )}
          </button>
        ))}
      </div>

      <table className="sr-only">
        <caption>{title}</caption>
        <thead>
          <tr>
            <th scope="col">Dönem</th>
            <th scope="col">Değer ({unit})</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.label}>
              <td>{d.label}</td>
              <td>{d.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}

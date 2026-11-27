/**
 * Kullanılan / onay bekleyen / kalan gösteren tek satırlık oran çubuğu.
 * Segmentler arasında 2px yüzey boşluğu bırakılır; kimlik yalnızca renkle değil
 * altındaki etiketli lejantla da verilir.
 */
export function ProgressBar({
  used,
  pending = 0,
  total,
  label,
  showLegend = true,
}: {
  used: number
  pending?: number
  total: number
  label: string
  showLegend?: boolean
}) {
  const safeTotal = Math.max(total, 1)
  const usedPct = Math.min(100, (used / safeTotal) * 100)
  const pendingPct = Math.min(100 - usedPct, (pending / safeTotal) * 100)
  const remaining = Math.max(0, total - used)
  // Bekleyen talepler düşüldükten sonra yeni talepte kullanılabilecek gün
  const free = Math.max(0, remaining - pending)

  return (
    <div>
      <div
        role="img"
        aria-label={`${label}: ${total} günün ${used} günü kullanıldı${pending ? `, ${pending} günü onay bekliyor` : ''}, ${remaining} gün kaldı`}
        className="flex h-2.5 w-full gap-[2px] overflow-hidden rounded-full bg-chart-track"
      >
        {usedPct > 0 && <span className="h-full rounded-full bg-chart-1" style={{ width: `${usedPct}%` }} />}
        {pendingPct > 0 && <span className="h-full rounded-full bg-chart-2" style={{ width: `${pendingPct}%` }} />}
      </div>
      {showLegend && (
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-chart-1" aria-hidden="true" />
            Kullanılan <b className="font-semibold text-ink">{used}</b>
          </span>
          {pending > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-chart-2" aria-hidden="true" />
              Onay bekleyen <b className="font-semibold text-ink">{pending}</b>
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-chart-track ring-1 ring-line" aria-hidden="true" />
            {pending > 0 ? 'Planlanabilir' : 'Kalan'} <b className="font-semibold text-ink">{pending > 0 ? free : remaining}</b>
          </span>
        </div>
      )}
    </div>
  )
}

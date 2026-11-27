import { ArrowUpRight, FileText } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { SourceRef } from '../../engine'

export function SourceCard({ source }: { source: SourceRef }) {
  return (
    <div className="fade-up mt-3 rounded-xl border border-line bg-card p-3.5 shadow-[inset_3px_0_0_0_var(--brand)]">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand-ink">
          <FileText className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-faint">Kaynak</p>
          <p className="truncate text-sm font-semibold text-ink">
            {source.policyTitle} <span className="font-normal text-muted">· {source.sectionHeading}</span>
          </p>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">“{source.excerpt}”</p>
          <Link
            to={`/dokumanlar/${source.policyId}#${source.sectionId}`}
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
          >
            Dokümanı aç <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  )
}

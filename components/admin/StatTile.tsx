'use client'

import { cn } from '@/lib/utils'

export interface StatTileProps {
  label: string
  value: string
  hint?: string
  /** Paint the figure with the single accent instead of ink. */
  accent?: boolean
}

/**
 * Editorial KPI tile: hairline rule, mono micro-label and an oversized tabular
 * figure. No cards, no shadows — the rule does the grouping.
 */
export default function StatTile({ label, value, hint, accent = false }: StatTileProps) {
  return (
    <div className="border-t border-line/15 pt-5">
      <p className="eyebrow">{label}</p>
      <p
        className={cn(
          'mt-3 font-display text-2xl tabular-nums tracking-tight sm:text-3xl',
          accent ? 'text-accent' : 'text-ink',
        )}
      >
        {value}
      </p>
      {hint ? (
        <p className="mt-1 font-sans text-[10px] uppercase tracking-[0.2em] text-muted">{hint}</p>
      ) : null}
    </div>
  )
}

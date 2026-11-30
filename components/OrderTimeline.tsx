import { BadgeCheck, Clock, PackageCheck, RotateCcw, Truck } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { cn, isoDate, ORDER_STATUS_LABEL } from '@/lib/utils'
import type { OrderStatus } from '@/lib/types'

interface Stage {
  status: OrderStatus
  icon: LucideIcon
}

/** The five fixed order stages, always rendered in this order. */
const STAGES: Stage[] = [
  { status: 'pending', icon: Clock },
  { status: 'confirmed', icon: BadgeCheck },
  { status: 'dispatched', icon: Truck },
  { status: 'delivered', icon: PackageCheck },
  { status: 'returned', icon: RotateCcw },
]

export interface OrderTimelineProps {
  status: OrderStatus
  timeline?: { status: OrderStatus; at: string; note?: string }[]
}

/**
 * Presentational order-status stepper. Stages up to and including the current
 * status are treated as reached; the current stage is emphasised. Timestamps
 * are read from the order timeline. No hooks — safe to render on the server.
 */
export function OrderTimeline({ status, timeline = [] }: OrderTimelineProps) {
  const activeIndex = Math.max(
    0,
    STAGES.findIndex((stage) => stage.status === status),
  )

  return (
    <ol className="relative">
      {STAGES.map((stage, i) => {
        const reached = i <= activeIndex
        const active = i === activeIndex
        const isLast = i === STAGES.length - 1
        const entry = timeline.find((t) => t.status === stage.status)
        const Icon = stage.icon

        return (
          <li key={stage.status} className="flex gap-5">
            <div className="flex flex-col items-center">
              <span
                aria-hidden="true"
                className={cn(
                  'flex h-9 w-9 shrink-0 items-center justify-center border transition-colors duration-500 ease-vxs',
                  reached ? 'border-bronze text-bronze' : 'border-line text-muted',
                  active && 'bg-ink text-canvas border-ink',
                )}
              >
                <Icon className="h-4 w-4" strokeWidth={1.5} />
              </span>
              {!isLast ? (
                <span
                  aria-hidden="true"
                  className={cn('w-px flex-1', reached ? 'bg-bronze' : 'bg-line')}
                />
              ) : null}
            </div>

            <div className={cn('pt-1.5', !isLast && 'pb-9')}>
              <p
                className={cn(
                  'font-sans text-[10px] uppercase tracking-wide2',
                  reached ? 'text-ink' : 'text-muted',
                )}
              >
                {ORDER_STATUS_LABEL[stage.status]}
              </p>
              <p className="mt-1 font-sans text-[10px] uppercase tracking-wide2 text-muted">
                {entry ? isoDate(entry.at) : '—'}
              </p>
              {active && entry?.note ? (
                <p className="mt-2 text-sm leading-relaxed text-muted">{entry.note}</p>
              ) : null}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

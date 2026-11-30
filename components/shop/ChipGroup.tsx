'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

export interface ChipOption {
  value: string
  label: string
  count?: number
}

/** One filter group; the active chip is animated between options with layoutId. */
export default function ChipGroup({
  groupId,
  label,
  options,
  value,
  onChange,
  className,
}: {
  groupId: string
  label: string
  options: ChipOption[]
  value: string
  onChange: (value: string) => void
  className?: string
}) {
  return (
    <div className={cn('flex min-w-0 items-center gap-3', className)}>
      <span className="shrink-0 font-sans text-[9px] uppercase tracking-wide2 text-muted">
        {label}
      </span>
      <div className="no-bar flex min-w-0 items-center gap-1 overflow-x-auto">
        {options.map((option) => {
          const active = option.value === value
          return (
            <button
              key={option.value}
              onClick={() => onChange(option.value)}
              aria-pressed={active}
              className={cn(
                'relative shrink-0 px-3.5 py-2 font-sans text-[10px] uppercase tracking-wide2 transition-colors duration-700 ease-vxs',
                active ? 'text-canvas' : 'text-muted hover:text-ink',
              )}
            >
              {active && (
                <motion.span
                  layoutId={`filter-${groupId}`}
                  transition={{ type: 'spring', stiffness: 420, damping: 36, mass: 0.6 }}
                  className="absolute inset-0 -z-10 bg-ink"
                />
              )}
              {option.label}
              {typeof option.count === 'number' && (
                <span className={cn('ml-1.5', active ? 'text-muted-dark' : 'text-muted/60')}>
                  {option.count}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

'use client'

import { MARQUEE_ITEMS } from '@/lib/catalog'
import { cn } from '@/lib/utils'

/**
 * Infinite kinetic ticker. Two identical tracks translate -50% so the loop is
 * seamless; pauses on hover, reverses on the secondary strip. Kept quiet —
 * small uppercase sans with hairline rules, not a loud banner.
 */
export default function Marquee({
  items = MARQUEE_ITEMS,
  speed = 34,
  reverse = false,
  className,
  separator = '—',
}: {
  items?: readonly string[]
  speed?: number
  reverse?: boolean
  className?: string
  separator?: string
}) {
  const track = [...items, ...items]

  return (
    <div
      className={cn(
        'group marquee-mask relative flex w-full select-none overflow-hidden border-y border-line py-4',
        className,
      )}
    >
      <div
        className={cn('flex w-max animate-marquee items-center group-hover:[animation-play-state:paused]')}
        style={{
          animationDuration: `${speed}s`,
          animationDirection: reverse ? 'reverse' : 'normal',
        }}
      >
        {track.map((item, i) => (
          <span key={`${item}-${i}`} className="flex shrink-0 items-center">
            <span className="whitespace-nowrap px-6 font-sans text-[11px] uppercase tracking-wide2 text-ink/75">
              {item}
            </span>
            <span className="text-bronze/70" aria-hidden>
              {separator}
            </span>
          </span>
        ))}
      </div>
    </div>
  )
}

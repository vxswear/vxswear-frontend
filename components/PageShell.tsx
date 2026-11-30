'use client'

import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { cn } from '@/lib/utils'

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

export interface PageShellProps {
  /** Small eyebrow label shown above the title. */
  eyebrow: string
  /** Oversized display headline. */
  title: string
  /** Optional "Last updated …" line (policy pages). */
  updated?: string
  /** Optional thematic icon element rendered beside the eyebrow. */
  icon?: ReactNode
  /** Prose pages cap the body at ~65ch; wide pages use the full column. */
  width?: 'prose' | 'wide'
  children: ReactNode
}

/**
 * Shared editorial page wrapper: a hairline hero with an oversized display
 * headline, then a body column in the quiet-luxury palette.
 */
export function PageShell({
  eyebrow,
  title,
  updated,
  icon,
  width = 'prose',
  children,
}: PageShellProps) {
  const reduce = useReducedMotion()

  const rise = (delay: number) => ({
    initial: reduce ? (false as const) : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, ease: EASE, delay: reduce ? 0 : delay },
  })

  return (
    <article className="bg-canvas text-ink">
      <header className="border-b border-line">
        <div className="shell pb-14 pt-32 md:pb-20 md:pt-40">
          <motion.p {...rise(0)} className="flex items-center gap-3 eyebrow">
            {icon ? <span className="text-bronze">{icon}</span> : null}
            <span>{eyebrow}</span>
          </motion.p>
          <motion.h1 {...rise(0.1)} className="display mt-6 max-w-5xl text-mega text-ink">
            {title}
          </motion.h1>
          {updated ? (
            <motion.p {...rise(0.2)} className="mt-8 font-sans text-[10px] uppercase tracking-wide2 text-muted">
              Last updated {updated}
            </motion.p>
          ) : null}
        </div>
      </header>

      <div className="shell py-16 md:py-24">
        <div className={cn(width === 'prose' && 'max-w-[65ch]')}>{children}</div>
      </div>
    </article>
  )
}

export interface PolicySectionProps {
  /** 1-based section number, rendered as a label. */
  index: number
  title: string
  children: ReactNode
}

/**
 * Numbered policy section: hairline divider, index label, serif heading and a
 * muted body. Reveals on scroll with a transform/opacity-only motion that
 * honours prefers-reduced-motion.
 */
export function PolicySection({ index, title, children }: PolicySectionProps) {
  const reduce = useReducedMotion()
  const label = String(index).padStart(2, '0')

  return (
    <motion.section
      initial={reduce ? (false as const) : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.8, ease: EASE }}
      className="border-t border-line pt-10 first:border-t-0 first:pt-0 md:pt-14"
    >
      <div className="grid gap-4 md:grid-cols-[3rem_1fr] md:gap-8">
        <span className="font-sans text-[10px] uppercase tracking-wide2 text-muted">/ {label}</span>
        <div>
          <h2 className="font-display text-2xl leading-tight text-ink md:text-3xl">{title}</h2>
          <div className="mt-5 space-y-4 leading-relaxed text-muted">{children}</div>
        </div>
      </div>
    </motion.section>
  )
}

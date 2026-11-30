'use client'

import { useRef } from 'react'
import Link from 'next/link'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import { cn } from '@/lib/utils'

type Props = {
  children: React.ReactNode
  href?: string
  onClick?: () => void
  className?: string
  variant?: 'solid' | 'outline' | 'acid'
  strength?: number
  type?: 'button' | 'submit'
  disabled?: boolean
  ariaLabel?: string
}

const VARIANTS = {
  solid: 'btn-solid',
  outline: 'btn-outline',
  acid: 'btn-acid',
} as const

/** Cursor-magnetic button: the label drifts toward the pointer, springs back on exit. */
export default function MagneticButton({
  children,
  href,
  onClick,
  className,
  variant = 'solid',
  strength = 14,
  type = 'button',
  disabled,
  ariaLabel,
}: Props) {
  const reduced = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 260, damping: 22, mass: 0.4 })
  const sy = useSpring(y, { stiffness: 260, damping: 22, mass: 0.4 })

  function move(e: React.MouseEvent) {
    if (reduced) return
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)
    const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)
    x.set(Math.max(-1, Math.min(1, dx)) * strength)
    y.set(Math.max(-1, Math.min(1, dy)) * strength)
  }

  function reset() {
    x.set(0)
    y.set(0)
  }

  const inner = (
    <motion.span
      style={{ x: sx, y: sy }}
      className="relative z-10 flex items-center gap-2 whitespace-nowrap"
    >
      {children}
    </motion.span>
  )

  const shared = {
    className: cn(VARIANTS[variant], 'group', disabled && 'opacity-40', className),
    onMouseMove: move,
    onMouseLeave: reset,
    'aria-label': ariaLabel,
  }

  return (
    <div ref={ref} className="inline-flex">
      {href ? (
        <Link href={href} {...shared}>
          {inner}
          <span className="pointer-events-none absolute inset-0 -translate-x-full bg-accent/25 transition-transform duration-700 ease-vxs group-hover:translate-x-0" />
        </Link>
      ) : (
        <button type={type} onClick={onClick} disabled={disabled} {...shared}>
          {inner}
          <span className="pointer-events-none absolute inset-0 -translate-x-full bg-accent/25 transition-transform duration-700 ease-vxs group-hover:translate-x-0" />
        </button>
      )}
    </div>
  )
}

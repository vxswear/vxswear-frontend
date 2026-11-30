'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import ProductCard from './ProductCard'
import Reveal from './Reveal'
import type { Product } from '@/lib/types'
import { cn } from '@/lib/utils'

/** Horizontal drag/scroll drop rail with a custom progress indicator. */
export default function TrendingSlider({
  products,
  title = 'Trending Pieces',
  eyebrow = 'This week',
}: {
  products: Product[]
  title?: string
  eyebrow?: string
}) {
  const rail = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)

  const measure = useCallback(() => {
    const el = rail.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    const value = max > 0 ? el.scrollLeft / max : 0
    setProgress(Math.min(1, Math.max(0, value)))
    setAtStart(el.scrollLeft <= 4)
    setAtEnd(el.scrollLeft >= max - 4)
  }, [])

  useEffect(() => {
    const el = rail.current
    if (!el) return
    measure()
    el.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      el.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
    }
  }, [measure, products.length])

  const nudge = (dir: 1 | -1) => {
    const el = rail.current
    if (!el) return
    el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.8, 720), behavior: 'smooth' })
  }

  // Nothing real to show — don't render an empty rail.
  if (products.length === 0) return null

  return (
    <section className="section-pad overflow-hidden">
      <div className="shell">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <h2 className="display mt-4 text-huge text-ink">{title}</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => nudge(-1)}
              disabled={atStart}
              aria-label="Previous pieces"
              className={cn(
                'grid h-11 w-11 place-items-center border border-line text-ink transition-colors duration-700 ease-vxs hover:border-ink hover:text-ink',
                atStart && 'opacity-30',
              )}
            >
              <ArrowLeft size={16} strokeWidth={1.5} />
            </button>
            <button
              onClick={() => nudge(1)}
              disabled={atEnd}
              aria-label="More pieces"
              className={cn(
                'grid h-11 w-11 place-items-center border border-line text-ink transition-colors duration-700 ease-vxs hover:border-ink hover:text-ink',
                atEnd && 'opacity-30',
              )}
            >
              <ArrowRight size={16} strokeWidth={1.5} />
            </button>
          </div>
        </Reveal>
      </div>

      <div
        ref={rail}
        className="no-bar mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-2 sm:px-8 lg:px-12"
      >
        {products.map((product, i) => (
          <div
            key={product._id}
            className="w-[74vw] shrink-0 snap-start sm:w-[42vw] lg:w-[26vw] xl:w-[19vw]"
          >
            <ProductCard product={product} index={i} />
          </div>
        ))}
      </div>

      <div className="shell mt-8">
        <div className="flex items-center gap-4">
          <div className="relative h-px flex-1 bg-line">
            <span
              className="absolute left-0 top-1/2 h-[2px] w-16 -translate-y-1/2 bg-bronze transition-transform duration-700 ease-vxs"
              style={{ transform: `translateX(${progress * 100}%)` }}
            />
          </div>
          <span className="font-sans text-[10px] uppercase tracking-wide2 text-muted">
            {String(Math.min(products.length, Math.round(progress * (products.length - 1)) + 1)).padStart(
              2,
              '0',
            )}{' '}
            / {String(products.length).padStart(2, '0')}
          </span>
        </div>
        <p className="mt-3 font-sans text-[10px] uppercase tracking-wide2 text-muted">
          Drag or scroll sideways
        </p>
      </div>
    </section>
  )
}

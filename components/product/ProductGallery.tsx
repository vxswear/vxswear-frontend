'use client'

import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ZoomIn } from 'lucide-react'
import SmartImage from '@/components/SmartImage'
import { cn } from '@/lib/utils'
import type { Product } from '@/lib/types'

/**
 * High-res gallery: hover magnifier on desktop, snap-scrolling rail on mobile,
 * thumbnail rail always available.
 */
export default function ProductGallery({ product }: { product: Product }) {
  const [active, setActive] = useState(0)
  const [zooming, setZooming] = useState(false)
  const [origin, setOrigin] = useState({ x: 50, y: 50 })
  const frame = useRef<HTMLDivElement>(null)

  const images = Array.isArray(product.images) ? product.images : []
  const frames = [images[0], images[1], images[2], product.lifestyleImage].filter(Boolean)

  function trackZoom(e: React.MouseEvent) {
    const el = frame.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    setOrigin({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    })
  }

  return (
    <div className="flex flex-col gap-4 lg:flex-row-reverse lg:gap-6">
      <div className="relative flex-1">
        <div
          ref={frame}
          onMouseEnter={() => setZooming(true)}
          onMouseLeave={() => setZooming(false)}
          onMouseMove={trackZoom}
          className="media relative aspect-[4/5] cursor-zoom-in overflow-hidden bg-surface"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={active}
              initial={{ opacity: 0, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0"
            >
              <SmartImage
                src={frames[active]}
                alt={`${product.name} — ${product.tagline || 'VXSWEAR Pakistan'}`}
                prompt={`high resolution e-commerce product photograph of the ${product.name} by VXSWEAR, ${product.colorName.toLowerCase()} ${product.fabric.toLowerCase()} at ${product.fabricGsm} GSM, ${product.fit.toLowerCase()}, studio lighting, seamless neutral backdrop, sharp textile weave detail`}
                colorHex={product.colorHex}
                priority={active === 0}
                sizes="(max-width: 1024px) 100vw, 55vw"
                className={cn(
                  'h-full w-full transition-transform duration-[700ms] ease-vxs',
                  zooming && 'scale-[1.75]',
                )}
                imgClassName={zooming ? 'transition-none' : undefined}
              />
            </motion.div>
          </AnimatePresence>

          <span className="pointer-events-none absolute bottom-4 right-4 hidden items-center gap-2 bg-canvas/80 px-3 py-1.5 font-sans text-[9px] uppercase tracking-wide2 text-muted backdrop-blur lg:flex">
            <ZoomIn size={12} strokeWidth={1.6} />
            Hover to zoom
          </span>
        </div>

        <div
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500"
          style={{
            transformOrigin: `${origin.x}% ${origin.y}%`,
          }}
          aria-hidden
        />
      </div>

      <div className="no-bar flex gap-3 overflow-x-auto lg:w-24 lg:flex-col lg:overflow-visible">
        {frames.map((src, i) => (
          <button
            key={`${src}-${i}`}
            onClick={() => setActive(i)}
            aria-label={`View image ${i + 1}`}
            aria-current={active === i}
            className={cn(
              'media h-24 w-20 shrink-0 border transition-all duration-700 ease-vxs lg:h-28 lg:w-full',
              active === i ? 'border-bronze opacity-100' : 'border-transparent opacity-55 hover:opacity-90',
            )}
          >
            <SmartImage
              src={src}
              alt={`${product.name} thumbnail ${i + 1}`}
              prompt={`${product.name} by VXSWEAR, ${product.colorName} ${product.category}, studio product photograph`}
              colorHex={product.colorHex}
              sizes="120px"
              className="h-full w-full"
            />
          </button>
        ))}
      </div>
    </div>
  )
}

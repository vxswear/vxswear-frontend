'use client'

import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { cn } from '@/lib/utils'

/**
 * Photography loader with a guaranteed-visible fallback:
 * the real uploaded photograph -> a typographic on-brand plate.
 * No stock or auto-generated placeholder is ever substituted, so product
 * grids only ever show imagery that was uploaded from /admin.
 */
export default function SmartImage({
  src,
  alt,
  className,
  imgClassName,
  sizes,
  priority = false,
  colorHex,
  label,
}: {
  src?: string
  alt: string
  /** Kept for call-site compatibility; no longer used to synthesise images. */
  prompt?: string
  className?: string
  imgClassName?: string
  sizes?: string
  priority?: boolean
  colorHex?: string
  label?: string
}) {
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const reduced = useReducedMotion()

  const showImage = Boolean(src) && !failed

  return (
    <div className={cn('media grain', className)} style={{ background: colorHex ?? undefined }}>
      {showImage && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={src}
          alt={alt}
          sizes={sizes}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={cn(
            'h-full w-full object-cover',
            !reduced && 'transition-opacity duration-700 ease-vxs',
            loaded ? 'opacity-100' : 'opacity-0',
            imgClassName,
          )}
        />
      )}

      {!showImage && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-surface"
        >
          <span className="wordmark text-4xl text-ink/25">VXS</span>
          <span className="font-mono text-[9px] uppercase tracking-[0.3em] text-muted">
            {label ?? alt}
          </span>
        </motion.div>
      )}
    </div>
  )
}

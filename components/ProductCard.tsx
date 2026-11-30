'use client'

import { useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Plus } from 'lucide-react'
import SmartImage from './SmartImage'
import { useCart } from './providers/CartProvider'
import { useAuth } from './providers/AuthProvider'
import type { Product, Size } from '@/lib/types'
import { cn, collectionLabel, formatPKR, isSoldOut } from '@/lib/utils'

/**
 * Product card — editorial hover cross-fade to the lifestyle frame and a
 * slide-up quick-size bar. Dual pricing shows the regular price alongside the
 * Warm Bronze Club price; members see their regular price struck through.
 */
export default function ProductCard({
  product,
  index = 0,
  priority = false,
}: {
  product: Product
  index?: number
  priority?: boolean
}) {
  const { add } = useCart()
  const { isMember } = useAuth()
  const [sizesOpen, setSizesOpen] = useState(false)
  const [added, setAdded] = useState<Size | null>(null)
  const soldOut = isSoldOut(product)

  function handleAdd(size: Size) {
    add(product, size)
    setAdded(size)
    setSizesOpen(false)
    window.setTimeout(() => setAdded(null), 1600)
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 34 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-8%' }}
      transition={{ duration: 1, delay: Math.min(index % 4, 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex flex-col will-move"
      onMouseEnter={() => setSizesOpen(true)}
      onMouseLeave={() => setSizesOpen(false)}
    >
      <div className="relative">
        <Link href={`/product/${product.slug}`} className="block" aria-label={product.name}>
          <div className="relative aspect-[3/4] overflow-hidden bg-surface">
            <SmartImage
              src={product.images?.[0]}
              alt={`${product.name} — ${product.tagline || 'VXSWEAR Pakistan'}`}
              prompt={`editorial e-commerce product photograph of a ${product.colorName.toLowerCase()} ${product.fit.toLowerCase()} ${product.category} for a luxury streetwear label, soft studio lighting, warm neutral seamless backdrop, sharp fabric texture detail, full garment visible`}
              colorHex={product.colorHex}
              priority={priority}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className={cn(
                'absolute inset-0 h-full w-full transition-all duration-900 ease-vxs group-hover:scale-[1.03]',
                'group-hover:opacity-0',
              )}
            />
            <SmartImage
              src={product.lifestyleImage}
              alt={`${product.name} worn`}
              prompt={`lifestyle editorial photograph of a model wearing a ${product.colorName.toLowerCase()} ${product.category} from a luxury streetwear brand, ${product.fit.toLowerCase()}, natural daylight, quiet luxury campaign framing, shot on 50mm`}
              colorHex={product.colorHex}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="absolute inset-0 h-full w-full scale-[1.04] opacity-0 transition-all duration-900 ease-vxs group-hover:scale-100 group-hover:opacity-100"
            />

            <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-2">
              <span className="bg-canvas/85 px-2.5 py-1 font-sans text-[9px] uppercase tracking-wide2 text-ink backdrop-blur">
                {collectionLabel(product.collectionLine)}
              </span>
            </div>

            {product.fabricGsm > 0 && (
              <span className="pointer-events-none absolute right-3 top-3 bg-canvas/85 px-2.5 py-1 font-sans text-[9px] uppercase tracking-wide2 text-muted backdrop-blur">
                {product.fabricGsm} GSM
              </span>
            )}

            {soldOut && (
              <div className="absolute inset-0 grid place-items-center bg-canvas/70">
                <span className="display text-2xl text-ink">Sold Out</span>
              </div>
            )}

            {/* Quick-add size bar */}
            {!soldOut && (
              <div
                className={cn(
                  'absolute inset-x-0 bottom-0 transition-all duration-700 ease-vxs',
                  sizesOpen ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0',
                )}
              >
                <div className="glass flex items-stretch border-t border-line">
                  {product.sizes.map((s) => (
                    <button
                      key={s.size}
                      disabled={s.stock === 0}
                      onClick={() => handleAdd(s.size)}
                      className={cn(
                        'flex-1 py-3.5 font-sans text-[10px] uppercase tracking-[0.16em] transition-colors duration-500',
                        s.stock === 0
                          ? 'cursor-not-allowed text-muted/35 line-through'
                          : 'text-ink hover:bg-ink hover:text-canvas',
                      )}
                      aria-label={`Add ${product.name} in size ${s.size}`}
                    >
                      {s.size}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Link>

        {/* Quick-add trigger for touch devices */}
        {!soldOut && (
          <button
            onClick={() => setSizesOpen((v) => !v)}
            aria-label="Quick add"
            className={cn(
              'absolute right-3 z-10 grid h-10 w-10 place-items-center transition-all duration-500 ease-vxs sm:right-4',
              sizesOpen ? 'bottom-[68px]' : 'bottom-3',
              added ? 'bg-bronze text-canvas' : 'glass border border-line text-ink',
            )}
          >
            {added ? <Check size={16} strokeWidth={1.5} /> : <Plus size={16} strokeWidth={1.25} />}
          </button>
        )}

        <AnimatePresence>
          {added && (
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute bottom-3 left-3 bg-canvas/85 px-2 py-1 font-sans text-[9px] uppercase tracking-wide2 text-bronze backdrop-blur"
            >
              Size {added} in bag
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <div className="flex flex-1 flex-col gap-1.5 pt-4">
        <div className="flex items-start justify-between gap-3">
          <Link href={`/product/${product.slug}`}>
            <h3 className="font-display text-[17px] leading-tight text-ink transition-opacity duration-500 hover:opacity-60">
              {product.name}
            </h3>
          </Link>
        </div>
        <p className="font-sans text-[12px] leading-snug text-muted">{product.tagline}</p>

        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2.5 gap-y-1 font-sans text-[12px] tracking-[0.02em]">
          <span className={cn(isMember ? 'text-muted/60 line-through' : 'text-ink')}>
            {formatPKR(product.regularPrice)}
          </span>
          <span className="text-line" aria-hidden>
            |
          </span>
          <span className="text-bronze">
            Club {formatPKR(product.memberPrice)}
          </span>
        </div>
      </div>
    </motion.article>
  )
}

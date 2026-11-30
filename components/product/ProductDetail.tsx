'use client'

import { useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ChevronDown,
  Minus,
  Package,
  Plus,
  RefreshCcw,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react'
import ProductGallery from './ProductGallery'
import SizeChartModal from './SizeChartModal'
import ProductGrid from '@/components/ProductGrid'
import Reveal from '@/components/Reveal'
import { useCart } from '@/components/providers/CartProvider'
import { useAuth } from '@/components/providers/AuthProvider'
import { categoryLabel, CLUB_MEMBERSHIP_PRICE, collectionLabel, cn, formatPKR, priceFor, totalStock } from '@/lib/utils'
import type { Product, Size } from '@/lib/types'

const EASE = [0.22, 1, 0.36, 1] as const
const SIZES: Size[] = ['S', 'M', 'L', 'XL']

const DETAIL_SECTIONS = [
  { key: 'fabric', title: 'Fabric & GSM' },
  { key: 'fit', title: 'Tailoring & Fit' },
  { key: 'care', title: 'Care' },
] as const

export default function ProductDetail({
  product,
  related,
}: {
  product: Product
  related: Product[]
}) {
  const { add } = useCart()
  const { isMember } = useAuth()
  const [size, setSize] = useState<Size | null>(null)
  const [qty, setQty] = useState(1)
  const [chartOpen, setChartOpen] = useState(false)
  const [openSection, setOpenSection] = useState<string | null>('fabric')
  const [warning, setWarning] = useState('')

  const stockLeft = totalStock(product)
  const selectedStock = product.sizes.find((s) => s.size === size)?.stock ?? 0
  const activePrice = priceFor(product, isMember)
  const lineLabel = collectionLabel(product.collectionLine)

  // Club maths — only worth showing when the per-unit gap beats the Rs. 300 fee.
  const clubGap = Math.max(0, product.regularPrice - product.memberPrice)
  const netSavings = Math.max(0, clubGap * qty - CLUB_MEMBERSHIP_PRICE)
  const showClubMath = !isMember && clubGap > CLUB_MEMBERSHIP_PRICE

  const waNumber = (process.env.NEXT_PUBLIC_WHATSAPP ?? '').replace(/\D/g, '')
  const waHref = waNumber
    ? `https://wa.me/${waNumber}?text=${encodeURIComponent(
        `Hi VXSWEAR — I have a sizing question about the ${product.name} (${product.slug}).`,
      )}`
    : ''

  function requireSize() {
    if (!size) {
      setWarning('Select a size first.')
      return false
    }
    setWarning('')
    return true
  }

  function handleAdd() {
    if (!requireSize()) return
    add(product, size as Size, qty)
  }

  return (
    <>
      <section className="shell pb-24 pt-[calc(var(--nav-h)+2.5rem)]">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 font-sans text-[10px] uppercase tracking-wide2 text-muted"
        >
          <Link href="/" className="link-line hover:text-ink">
            Home
          </Link>
          <span aria-hidden>/</span>
          <Link href="/shop" className="link-line hover:text-ink">
            Shop
          </Link>
          <span aria-hidden>/</span>
          <Link
            href={`/shop?collection=${product.collectionLine}`}
            className="link-line hover:text-ink"
          >
            {lineLabel}
          </Link>
          <span aria-hidden>/</span>
          <span className="text-ink">{product.name}</span>
        </nav>

        <div className="mt-8 grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <ProductGallery product={product} />

          <div className="lg:sticky lg:top-[calc(var(--nav-h)+2rem)] lg:self-start">
            <p className="eyebrow">
              {lineLabel} · {categoryLabel(product.category)}
            </p>
            <h1 className="display mt-4 text-4xl text-ink sm:text-5xl xl:text-6xl">
              {product.name}
            </h1>
            <p className="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-muted">
              {product.tagline}
            </p>

            {/* Dual pricing — regular beside the Warm Bronze Club price */}
            <div className="mt-6">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 font-sans">
                <span
                  className={cn(
                    'text-[22px] tracking-tight',
                    isMember ? 'text-muted/60 line-through' : 'text-ink',
                  )}
                >
                  {formatPKR(product.regularPrice)}
                </span>
                {product.compareAtPrice && product.compareAtPrice > product.regularPrice && (
                  <span className="text-[13px] text-muted/60 line-through">
                    {formatPKR(product.compareAtPrice)}
                  </span>
                )}
                <span className="text-line" aria-hidden>
                  |
                </span>
                <span className="text-[15px] text-bronze">
                  Club {formatPKR(product.memberPrice)}
                </span>
              </div>
              {isMember ? (
                <p className="mt-2 font-sans text-[10px] uppercase tracking-wide2 text-bronze">
                  Member pricing applied
                </p>
              ) : (
                <p className="mt-2 font-sans text-[10px] uppercase tracking-wide2 text-muted">
                  <Link href="/membership" className="link-line text-bronze">
                    Join the Club
                  </Link>{' '}
                  to unlock member pricing
                </p>
              )}
              {showClubMath && (
                <p className="mt-2 font-sans text-[11px] tracking-[0.02em] text-bronze">
                  Unlock Club ({formatPKR(CLUB_MEMBERSHIP_PRICE)}) — save {formatPKR(netSavings)} on
                  this order today.
                </p>
              )}
            </div>

            <p className="mt-3 font-sans text-[10px] uppercase tracking-wide2 text-muted">
              Inclusive of all taxes · {product.rating} ★ from {product.reviewsCount} reviews
            </p>

            {/* Spec badges */}
            <div className="mt-7 flex flex-wrap gap-2">
              {[
                ...(product.fabricGsm > 0 ? [`${product.fabricGsm} GSM`] : []),
                product.fit,
                product.fabric,
                product.colorName,
              ].map(
                (badge) => (
                  <span
                    key={badge}
                    className="border border-line px-3 py-1.5 font-sans text-[9px] uppercase tracking-wide2 text-muted"
                  >
                    {badge}
                  </span>
                ),
              )}
            </div>

            {/* Colour */}
            <div className="mt-8 flex items-center gap-3">
              <span className="label mb-0">Colour</span>
              <span
                className="h-6 w-6 border border-line"
                style={{ background: product.colorHex }}
                aria-hidden
              />
              <span className="font-sans text-[11px] uppercase tracking-wide2 text-ink">
                {product.colorName}
              </span>
            </div>

            {/* Size selector */}
            <div className="mt-8">
              {product.modelInfo ? (
                <p className="mb-4 font-sans text-[11px] tracking-[0.02em] text-muted">
                  {product.modelInfo}
                </p>
              ) : null}
              <div className="flex items-center justify-between">
                <span className="label mb-0">Size</span>
                <button
                  onClick={() => setChartOpen(true)}
                  className="flex items-center gap-2 font-sans text-[10px] uppercase tracking-wide2 text-muted transition-colors duration-700 hover:text-ink"
                >
                  <Ruler size={13} strokeWidth={1.5} />
                  Size guide (in / cm)
                </button>
              </div>

              <div className="mt-3 grid grid-cols-4 gap-2">
                {SIZES.map((option) => {
                  const entry = product.sizes.find((s) => s.size === option)
                  const available = (entry?.stock ?? 0) > 0
                  const active = size === option
                  return (
                    <button
                      key={option}
                      disabled={!available}
                      onClick={() => {
                        setSize(option)
                        setWarning('')
                      }}
                      aria-pressed={active}
                      className={cn(
                        'relative border py-3.5 font-sans text-[11px] uppercase tracking-wide2 transition-all duration-700 ease-vxs',
                        active
                          ? 'border-ink bg-ink text-canvas'
                          : available
                            ? 'border-line text-ink hover:border-ink'
                            : 'cursor-not-allowed border-line text-muted/35 line-through',
                      )}
                    >
                      {option}
                    </button>
                  )
                })}
              </div>

              <AnimatePresence mode="wait">
                {warning && (
                  <motion.p
                    key={warning}
                    role="alert"
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mt-3 font-sans text-[10px] uppercase tracking-wide2 text-bronze"
                  >
                    {warning}
                  </motion.p>
                )}
                {!warning && size && selectedStock <= 3 && (
                  <motion.p
                    key={`low-${size}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mt-3 font-sans text-[10px] uppercase tracking-wide2 text-bronze"
                  >
                    Only {selectedStock} left in {size}
                  </motion.p>
                )}
                {!warning && !size && (
                  <motion.p
                    key="stock-note"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mt-3 font-sans text-[10px] uppercase tracking-wide2 text-muted"
                  >
                    {stockLeft > 0 ? `${stockLeft} units in stock` : 'Sold out — restocking soon'}
                  </motion.p>
                )}
              </AnimatePresence>

              {waHref ? (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-block border-b border-line pb-0.5 font-sans text-[10px] uppercase tracking-wide2 text-muted transition-colors duration-700 hover:border-bronze hover:text-bronze"
                >
                  Questions on sizing? Message our stylist
                </a>
              ) : null}
            </div>

            {/* Quantity + add to bag */}
            <div className="mt-8 flex items-stretch gap-3">
              <div className="flex items-center border border-line">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="grid h-full w-11 place-items-center text-ink transition-colors duration-700 hover:bg-ink/5"
                >
                  <Minus size={14} strokeWidth={1.8} />
                </button>
                <span className="w-10 text-center font-sans text-[13px]">{qty}</span>
                <button
                  onClick={() => setQty((q) => Math.min(10, q + 1))}
                  aria-label="Increase quantity"
                  className="grid h-full w-11 place-items-center text-ink transition-colors duration-700 hover:bg-ink/5"
                >
                  <Plus size={14} strokeWidth={1.8} />
                </button>
              </div>

              <button
                onClick={handleAdd}
                disabled={stockLeft === 0}
                className="btn-solid flex-1"
              >
                <ShoppingBag size={15} strokeWidth={1.5} />
                Add to Bag
              </button>
            </div>

            {/* Delivery & exchange micro-strip */}
            <div className="mt-3 flex flex-col gap-1 font-sans text-[10px] uppercase tracking-wide2 text-muted">
              <p>Karachi: 24–48 hrs · Nationwide: 3–5 days</p>
              <p>7-Day Easy Size Exchange</p>
            </div>

            {/* Service lines */}
            <ul className="mt-8 grid gap-3 border-t border-line pt-6 sm:grid-cols-2">
              {[
                { Icon: Truck, text: 'Complimentary delivery above Rs. 5,000 · else Rs. 250' },
                { Icon: ShieldCheck, text: 'Cash on Delivery nationwide' },
                { Icon: RefreshCcw, text: '7-day returns, one free size exchange' },
                { Icon: Package, text: 'Dispatched within 24 hours (Mon–Sat)' },
              ].map(({ Icon, text }) => (
                <li key={text} className="flex items-start gap-3">
                  <Icon size={15} strokeWidth={1.5} className="mt-0.5 shrink-0 text-bronze" />
                  <span className="text-[13px] leading-snug text-muted">{text}</span>
                </li>
              ))}
            </ul>

            {/* Accordions */}
            <div className="mt-9 border-t border-line">
              {DETAIL_SECTIONS.map((section) => {
                const open = openSection === section.key
                return (
                  <div key={section.key} className="border-b border-line">
                    <button
                      onClick={() => setOpenSection(open ? null : section.key)}
                      aria-expanded={open}
                      className="flex w-full items-center justify-between gap-4 py-4 text-left"
                    >
                      <span className="font-sans text-[11px] uppercase tracking-wide2 text-ink">
                        {section.title}
                      </span>
                      <ChevronDown
                        size={16}
                        strokeWidth={1.5}
                        className={cn(
                          'shrink-0 text-muted transition-transform duration-700 ease-vxs',
                          open && 'rotate-180',
                        )}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {open && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.6, ease: EASE }}
                          className="overflow-hidden"
                        >
                          <div className="pb-5 text-[14px] leading-relaxed text-muted">
                            {section.key === 'fabric' && (
                              <p>
                                {product.description}
                                <br />
                                <span className="mt-3 block font-sans text-[10px] uppercase tracking-wide2 text-muted">
                                  {product.fabric}
                                  {product.fabricGsm > 0 ? ` · ${product.fabricGsm} GSM` : ''}
                                </span>
                              </p>
                            )}
                            {section.key === 'fit' && (
                              <p>
                                Cut as{' '}
                                <strong className="font-normal text-ink">{product.fit}</strong>. Model
                                is 183 cm / 6&apos;0&quot; and usually wears M or L. Between sizes,
                                size up for the oversized Contemporary cuts and down for Heritage
                                tailoring. Full measurements are in the size guide above.
                              </p>
                            )}
                            {section.key === 'care' && (
                              <p>
                                Machine wash cold, inside out, with like colours. Line dry in shade.
                                Warm iron on the reverse. Do not bleach. Store folded — this piece
                                will relax further with every wash.
                              </p>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="shell section-pad border-t border-line">
          <Reveal>
            <p className="eyebrow">Same collection</p>
            <h2 className="display mt-4 text-3xl text-ink sm:text-4xl">
              Complete the {lineLabel} wardrobe
            </h2>
          </Reveal>
          <ProductGrid products={related} columns={4} className="mt-12" />
        </section>
      )}

      {/* Sticky mobile purchase bar */}
      <div className="glass fixed inset-x-0 bottom-0 z-[80] border-t border-line px-4 py-3 lg:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate font-sans text-[12px] uppercase tracking-wide2 text-ink">
              {formatPKR(activePrice * qty)}
            </p>
            <p className="truncate font-sans text-[9px] uppercase tracking-wide2 text-muted">
              {size ? `Size ${size} · Qty ${qty}` : 'Select a size'}
            </p>
          </div>
          <button onClick={handleAdd} disabled={stockLeft === 0} className="btn-solid flex-1 py-3">
            <ShoppingBag size={15} strokeWidth={1.5} />
            Add to Bag
          </button>
        </div>
      </div>

      <SizeChartModal
        open={chartOpen}
        onClose={() => setChartOpen(false)}
        category={product.category}
        fit={product.fit}
      />
    </>
  )
}

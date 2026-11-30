'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Crown, Minus, Plus, ShoppingBag, Tag, Truck, X } from 'lucide-react'
import SmartImage from './SmartImage'
import { useCart } from './providers/CartProvider'
import { couponDiscount } from '@/lib/api'
import { lockScroll } from '@/lib/scroll'
import { cn, collectionLabel, formatPKR, SHIPPING, CLUB_MEMBERSHIP_PRICE } from '@/lib/utils'

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

export default function CartDrawer() {
  const {
    lines,
    count,
    subtotal,
    shipping,
    coupon,
    couponMessage,
    drawerOpen,
    closeDrawer,
    remove,
    setQty,
    applyCoupon,
    clearCoupon,
    memberPricing,
  } = useCart()

  const [code, setCode] = useState('')
  const [feedback, setFeedback] = useState('')

  const discount = coupon ? couponDiscount(coupon, subtotal) : 0
  const remaining = Math.max(0, SHIPPING.freeAbove - subtotal)
  const progress = Math.min(100, Math.round((subtotal / SHIPPING.freeAbove) * 100))
  const total = Math.max(0, subtotal + shipping - discount)

  // Headroom the bag would gain from Club member pricing.
  const potentialSaving = lines.reduce(
    (sum, line) => sum + Math.max(0, line.regularPrice - line.memberPrice) * line.qty,
    0,
  )
  // Net of the flat Rs. 300 Club fee — the honest "today" number.
  const netSavings = potentialSaving - CLUB_MEMBERSHIP_PRICE

  useEffect(() => {
    lockScroll(drawerOpen)
    return () => lockScroll(false)
  }, [drawerOpen])

  useEffect(() => {
    if (!drawerOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeDrawer()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [drawerOpen, closeDrawer])

  useEffect(() => {
    if (!drawerOpen) {
      setFeedback('')
      setCode('')
    }
  }, [drawerOpen])

  return (
    <AnimatePresence>
      {drawerOpen && (
        <>
          <motion.div
            key="cart-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            onClick={closeDrawer}
            className="fixed inset-0 z-[112] bg-ink/35 backdrop-blur-[2px]"
          />

          <motion.aside
            key="cart-panel"
            role="dialog"
            aria-label="Shopping bag"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.8, ease: EASE }}
            className="glass fixed right-0 top-0 z-[114] flex h-full w-full max-w-[460px] flex-col border-l border-line"
          >
            <header className="flex items-center justify-between border-b border-line px-7 py-6">
              <div className="flex items-center gap-3">
                <ShoppingBag size={17} strokeWidth={1.4} className="text-ink" />
                <h2 className="eyebrow">Your Bag ({count})</h2>
              </div>
              <button
                onClick={closeDrawer}
                aria-label="Close bag"
                className="grid h-9 w-9 place-items-center border border-line text-ink transition-colors duration-500 ease-vxs hover:bg-ink hover:text-canvas"
              >
                <X size={16} strokeWidth={1.5} />
              </button>
            </header>

            {/* Free-delivery progress */}
            {count > 0 && (
              <div className="border-b border-line px-7 py-5">
                <div className="flex items-center justify-between font-sans text-[10px] uppercase tracking-wide2">
                  <span className="flex items-center gap-2 text-muted">
                    <Truck size={13} strokeWidth={1.5} />
                    {remaining > 0
                      ? `${formatPKR(remaining)} away from complimentary delivery`
                      : 'Complimentary delivery unlocked'}
                  </span>
                  <span className="text-muted">{progress}%</span>
                </div>
                <div className="mt-3 h-px w-full overflow-hidden bg-line">
                  <motion.div
                    className="h-full bg-bronze"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.8, ease: EASE }}
                  />
                </div>
              </div>
            )}

            <div data-lenis-prevent className="flex-1 overflow-y-auto overscroll-contain px-7">
              {count === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-5 text-center">
                  <p className="display text-3xl text-ink">Your bag is empty</p>
                  <p className="max-w-[30ch] text-sm leading-relaxed text-muted">
                    Two lines, one wardrobe. Start with the linen shirt or the knit polo.
                  </p>
                  <Link href="/shop" onClick={closeDrawer} className="btn-outline mt-2">
                    Browse the collection
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-line">
                  {lines.map((line) => {
                    const unit = memberPricing ? line.memberPrice : line.regularPrice
                    return (
                      <motion.li
                        key={`${line.productId}-${line.size}`}
                        layout
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.5, ease: EASE }}
                        className="flex gap-4 py-6"
                      >
                        <Link
                          href={`/product/${line.slug}`}
                          onClick={closeDrawer}
                          className="media h-[104px] w-[80px] shrink-0"
                        >
                          <SmartImage
                            src={line.image}
                            alt={line.name}
                            prompt={`VXSWEAR ${line.name} editorial product photograph, size ${line.size}`}
                            className="h-full w-full"
                            sizes="80px"
                          />
                        </Link>

                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-3">
                            <Link
                              href={`/product/${line.slug}`}
                              onClick={closeDrawer}
                              className="font-display text-[16px] leading-tight text-ink transition-opacity duration-500 hover:opacity-60"
                            >
                              {line.name}
                            </Link>
                            <button
                              onClick={() => remove(line.productId, line.size)}
                              aria-label={`Remove ${line.name}`}
                              className="shrink-0 text-muted transition-colors duration-500 hover:text-ink"
                            >
                              <X size={14} strokeWidth={1.5} />
                            </button>
                          </div>

                          <p className="mt-1.5 font-sans text-[10px] uppercase tracking-wide2 text-muted">
                            {collectionLabel(line.collectionLine)} · Size {line.size}
                          </p>

                          <div className="mt-auto flex items-center justify-between pt-3">
                            <div className="flex items-center border border-line">
                              <button
                                onClick={() => setQty(line.productId, line.size, line.qty - 1)}
                                aria-label="Decrease quantity"
                                className="grid h-8 w-8 place-items-center text-ink transition-colors duration-500 ease-vxs hover:bg-ink hover:text-canvas"
                              >
                                <Minus size={13} strokeWidth={1.5} />
                              </button>
                              <span className="w-8 text-center font-sans text-[12px] text-ink">
                                {line.qty}
                              </span>
                              <button
                                onClick={() => setQty(line.productId, line.size, line.qty + 1)}
                                aria-label="Increase quantity"
                                className="grid h-8 w-8 place-items-center text-ink transition-colors duration-500 ease-vxs hover:bg-ink hover:text-canvas"
                              >
                                <Plus size={13} strokeWidth={1.5} />
                              </button>
                            </div>
                            <span className="font-sans text-[13px] text-ink">
                              {formatPKR(unit * line.qty)}
                            </span>
                          </div>
                        </div>
                      </motion.li>
                    )
                  })}
                </ul>
              )}
            </div>

            {count > 0 && (
              <footer className="border-t border-line px-7 pb-7 pt-6">
                {/* Club upgrade / member status */}
                {memberPricing ? (
                  <div className="mb-5 flex items-start gap-3 border border-line bg-surface px-4 py-3.5">
                    <Crown size={15} strokeWidth={1.5} className="mt-0.5 shrink-0 text-bronze" />
                    <div>
                      <p className="font-sans text-[10px] uppercase tracking-wide2 text-bronze">
                        Member pricing applied
                      </p>
                      {potentialSaving > 0 && (
                        <p className="mt-1 text-[13px] leading-relaxed text-muted">
                          You&apos;re saving {formatPKR(potentialSaving)} on this bag.
                        </p>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="mb-5 border border-bronze/40 bg-bronze/[0.06] px-4 py-4">
                    <p className="flex items-center gap-2 font-sans text-[10px] uppercase tracking-wide2 text-bronze">
                      <Crown size={13} strokeWidth={1.5} />
                      VXSWEAR Club
                    </p>
                    <p className="mt-2 text-[13px] leading-relaxed text-muted">
                      {potentialSaving > 0
                        ? `Unlock member prices and save ${formatPKR(potentialSaving)} on this bag.`
                        : 'Unlock member prices on every piece, always.'}
                    </p>
                    {netSavings > 0 && (
                      <p className="mt-2 font-sans text-[11px] tracking-[0.02em] text-bronze">
                        Unlock Club ({formatPKR(CLUB_MEMBERSHIP_PRICE)}) — save{' '}
                        {formatPKR(netSavings)} on this order today.
                      </p>
                    )}
                    <Link
                      href="/membership"
                      onClick={closeDrawer}
                      className="btn-acid mt-3.5 w-full justify-center"
                    >
                      Join the Club · {formatPKR(CLUB_MEMBERSHIP_PRICE)}
                    </Link>
                  </div>
                )}

                {/* Promo code */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    const res = applyCoupon(code)
                    setFeedback(res.message)
                  }}
                  className="flex items-center gap-3 border-b border-line focus-within:border-ink"
                >
                  <Tag size={14} strokeWidth={1.5} className="text-muted" />
                  <input
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="VXS10"
                    aria-label="Promo code"
                    className="w-full bg-transparent py-2.5 font-sans text-[11px] uppercase tracking-wide2 text-ink outline-none placeholder:text-muted/60"
                  />
                  <button
                    type="submit"
                    className="shrink-0 py-2.5 font-sans text-[10px] uppercase tracking-wide2 text-ink transition-colors duration-500 hover:text-bronze"
                  >
                    Apply
                  </button>
                </form>

                {coupon ? (
                  <div className="mt-3 flex items-center justify-between font-sans text-[10px] uppercase tracking-wide2">
                    <span className="text-bronze">
                      {coupon.code} · {coupon.label}
                    </span>
                    <button
                      onClick={clearCoupon}
                      className="text-muted transition-colors duration-500 hover:text-ink"
                    >
                      Remove
                    </button>
                  </div>
                ) : feedback || couponMessage ? (
                  <p className="mt-3 font-sans text-[10px] uppercase tracking-wide2 text-muted">
                    {feedback || couponMessage}
                  </p>
                ) : null}

                <dl className="mt-5 flex flex-col gap-2 font-sans text-[12px]">
                  <div className="flex justify-between text-muted">
                    <dt>Subtotal</dt>
                    <dd className="text-ink">{formatPKR(subtotal)}</dd>
                  </div>
                  <div className="flex justify-between text-muted">
                    <dt>Delivery</dt>
                    <dd className="text-ink">{shipping === 0 ? 'Complimentary' : formatPKR(shipping)}</dd>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-bronze">
                      <dt>Discount</dt>
                      <dd>− {formatPKR(discount)}</dd>
                    </div>
                  )}
                  <div className="mt-2 flex items-baseline justify-between border-t border-line pt-3">
                    <dt className="font-sans text-[10px] uppercase tracking-wide2 text-muted">Total</dt>
                    <dd className="font-display text-[20px] leading-none text-ink">
                      {formatPKR(total)}
                    </dd>
                  </div>
                </dl>

                <Link
                  href="/checkout"
                  onClick={closeDrawer}
                  className={cn('btn-solid mt-5 w-full justify-center')}
                >
                  Checkout
                  <ArrowRight size={15} strokeWidth={1.6} />
                </Link>
                <button
                  onClick={closeDrawer}
                  className="mt-3 w-full text-center font-sans text-[10px] uppercase tracking-wide2 text-muted transition-colors duration-500 hover:text-ink"
                >
                  Continue shopping
                </button>
              </footer>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}

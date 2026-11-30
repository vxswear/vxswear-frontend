'use client'

import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Crown, Tag, Truck } from 'lucide-react'
import SmartImage from '@/components/SmartImage'
import { useCart } from '@/components/providers/CartProvider'
import { computeTotals } from '@/lib/api'
import { cn, formatPKR, SHIPPING } from '@/lib/utils'
import type { PaymentMethod } from '@/lib/types'

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

export interface OrderSummaryProps {
  /** The currently selected method — drives whether the prepaid discount applies. */
  paymentMethod: PaymentMethod | null
  /** Session member — member pricing is already active. */
  isMember?: boolean
  /** Guest opted to add the Rs. 300 Club membership at checkout. */
  addMembership?: boolean
  className?: string
}

/**
 * Sticky order summary: line items, promo code, the free-delivery progress bar
 * and the full money breakdown. Every line is re-priced against member pricing
 * when the Club add-on (or an existing membership) is active, and all totals
 * come exclusively from `computeTotals` so the mocked + live contracts can
 * never drift apart.
 */
export function OrderSummary({
  paymentMethod,
  isMember = false,
  addMembership = false,
  className,
}: OrderSummaryProps) {
  const { lines, subtotal, coupon, couponMessage, applyCoupon, clearCoupon } = useCart()
  const reduced = useReducedMotion()

  const [code, setCode] = useState('')
  const [feedback, setFeedback] = useState('')

  const memberPricing = isMember || addMembership
  const memberSubtotal = lines.reduce((sum, line) => sum + line.memberPrice * line.qty, 0)
  const effectiveSubtotal = memberPricing ? memberSubtotal : subtotal

  const totals = computeTotals({
    subtotal: effectiveSubtotal,
    coupon,
    paymentMethod: paymentMethod ?? 'cod',
    isMember,
    addMembershipToOrder: addMembership,
  })

  const remaining = Math.max(0, SHIPPING.freeAbove - effectiveSubtotal)
  const progress = Math.min(100, Math.round((effectiveSubtotal / SHIPPING.freeAbove) * 100))

  function applyPromo() {
    const res = applyCoupon(code)
    setFeedback(res.message)
  }

  return (
    <section
      aria-label="Order summary"
      className={cn('border border-line bg-surface/40 p-6 sm:p-7', className)}
    >
      <div className="flex items-center justify-between">
        <h2 className="eyebrow">Your Order</h2>
        {memberPricing ? (
          <span className="flex items-center gap-1.5 font-sans text-[10px] uppercase tracking-wide2 text-bronze">
            <Crown size={12} strokeWidth={1.5} />
            Member pricing
          </span>
        ) : null}
      </div>

      <ul className="mt-5 divide-y divide-line border-y border-line">
        {lines.map((line) => {
          const unit = memberPricing ? line.memberPrice : line.regularPrice
          return (
            <li key={`${line.productId}-${line.size}`} className="flex gap-4 py-4">
              <SmartImage
                src={line.image}
                alt={line.name}
                prompt={`VXSWEAR ${line.name} editorial product photograph, size ${line.size}`}
                className="h-[92px] w-[72px] shrink-0"
                sizes="72px"
              />
              <div className="flex min-w-0 flex-1 flex-col">
                <p className="font-display text-[15px] leading-tight text-ink">{line.name}</p>
                <p className="mt-1 font-sans text-[10px] uppercase tracking-wide2 text-muted">
                  Size {line.size} · Qty {line.qty}
                </p>
                <p className="mt-auto flex items-baseline gap-2 pt-3 font-sans text-[13px] text-ink">
                  {formatPKR(unit * line.qty)}
                  {memberPricing && line.regularPrice > line.memberPrice ? (
                    <span className="font-sans text-[11px] text-muted/70 line-through">
                      {formatPKR(line.regularPrice * line.qty)}
                    </span>
                  ) : null}
                </p>
              </div>
            </li>
          )
        })}
      </ul>

      {/* Free-delivery progress */}
      <div className="mt-5">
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
            initial={reduced ? false : { width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.8, ease: EASE }}
          />
        </div>
      </div>

      {/* Promo code — a plain row, not a nested <form>, so it never submits checkout */}
      <div className="mt-6 flex items-center gap-3 border-b border-line focus-within:border-ink">
        <Tag size={14} strokeWidth={1.5} className="text-muted" />
        <input
          value={code}
          onChange={(event) => setCode(event.target.value.toUpperCase())}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              applyPromo()
            }
          }}
          placeholder="VXS10"
          aria-label="Promo code"
          autoComplete="off"
          spellCheck={false}
          className="w-full bg-transparent py-2.5 font-sans text-[11px] uppercase tracking-wide2 text-ink outline-none placeholder:text-muted/60"
        />
        <button
          type="button"
          onClick={applyPromo}
          className="shrink-0 py-2.5 font-sans text-[10px] uppercase tracking-wide2 text-ink transition-colors duration-500 hover:text-bronze"
        >
          Apply
        </button>
      </div>

      {coupon ? (
        <div className="mt-3 flex items-center justify-between font-sans text-[10px] uppercase tracking-wide2">
          <span className="text-bronze">
            {coupon.code} · {coupon.label}
          </span>
          <button
            type="button"
            onClick={clearCoupon}
            className="text-muted transition-colors duration-500 hover:text-ink"
          >
            Remove
          </button>
        </div>
      ) : feedback || couponMessage ? (
        <p role="status" className="mt-3 font-sans text-[10px] uppercase tracking-wide2 text-muted">
          {feedback || couponMessage}
        </p>
      ) : null}

      {/* Breakdown */}
      <dl className="mt-6 space-y-3 font-sans text-[12px]">
        <div className="flex items-center justify-between text-muted">
          <dt>Subtotal</dt>
          <dd className="text-ink">{formatPKR(totals.subtotal)}</dd>
        </div>
        <div className="flex items-center justify-between text-muted">
          <dt>Delivery</dt>
          <dd className="text-ink">
            {totals.shipping === 0 ? 'Complimentary' : formatPKR(totals.shipping)}
          </dd>
        </div>
        {totals.discount > 0 ? (
          <div className="flex items-center justify-between text-bronze">
            <dt>Coupon discount</dt>
            <dd>− {formatPKR(totals.discount)}</dd>
          </div>
        ) : null}
        {paymentMethod === 'online' && totals.prepaidDiscount > 0 ? (
          <div className="flex items-center justify-between text-bronze">
            <dt>Online discount</dt>
            <dd>− {formatPKR(totals.prepaidDiscount)}</dd>
          </div>
        ) : null}
        {totals.membershipFee > 0 ? (
          <div className="flex items-center justify-between text-muted">
            <dt>VXSWEAR Club membership</dt>
            <dd className="text-ink">{formatPKR(totals.membershipFee)}</dd>
          </div>
        ) : null}
        <div className="mt-2 flex items-baseline justify-between border-t border-line pt-3">
          <dt className="font-sans text-[10px] uppercase tracking-wide2 text-muted">Total</dt>
          <dd className="font-display text-[22px] leading-none text-ink">
            {formatPKR(totals.total)}
          </dd>
        </div>
      </dl>
    </section>
  )
}

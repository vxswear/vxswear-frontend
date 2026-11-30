'use client'

import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Check, Crown, LoaderCircle, Lock, MessageCircle } from 'lucide-react'
import { FieldRow } from '@/components/checkout/FieldRow'
import { OrderSummary } from '@/components/checkout/OrderSummary'
import { CodOtpModal } from '@/components/checkout/CodOtpModal'
import { useCart } from '@/components/providers/CartProvider'
import { useAuth } from '@/components/providers/AuthProvider'
import { computeTotals, createOrder } from '@/lib/api'
import {
  cn,
  CLUB_MEMBERSHIP_PRICE,
  formatPKR,
  formatPhone,
  isValidPakistaniPhone,
  PAKISTAN_CITIES,
  SHIPPING,
} from '@/lib/utils'
import type { ApiOrderPayload, PaymentMethod } from '@/lib/types'

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const ACCEPTED = ['Visa', 'Mastercard', 'JazzCash', 'Easypaisa']

type FieldKey = 'fullName' | 'phone' | 'city' | 'address' | 'email' | 'payment'

/** Normalise any accepted input (0300…, 0300-…, +92300…) to 11 local digits. */
function toLocalDigits(input: string) {
  let digits = input.replace(/\D/g, '')
  if (digits.startsWith('92')) digits = `0${digits.slice(2)}`
  return digits.slice(0, 11)
}

export default function CheckoutPage() {
  const router = useRouter()
  const reduced = useReducedMotion()
  const { lines, subtotal, coupon, clear } = useCart()
  const { user, ready, isMember, joinClub, refresh } = useAuth()

  const [mounted, setMounted] = useState(false)
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [city, setCity] = useState('')
  const [address, setAddress] = useState('')
  const [notes, setNotes] = useState('')
  const [email, setEmail] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null)
  const [addMembership, setAddMembership] = useState(false)
  const [touched, setTouched] = useState<Record<FieldKey, boolean>>({
    fullName: false,
    phone: false,
    city: false,
    address: false,
    email: false,
    payment: false,
  })
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [orderError, setOrderError] = useState('')
  const [otpOpen, setOtpOpen] = useState(false)

  useEffect(() => setMounted(true), [])

  // The Membership page can queue the Club upgrade before sending the shopper here.
  useEffect(() => {
    if (window.localStorage.getItem('vxs.club.optin') !== '1') return
    window.localStorage.removeItem('vxs.club.optin')
    if (!isMember) setAddMembership(true)
  }, [isMember])

  // A signed-in member never sees the upgrade checkbox.
  useEffect(() => {
    if (isMember) setAddMembership(false)
  }, [isMember])

  // Prefill delivery details from the session when available.
  useEffect(() => {
    if (!ready || !user) return
    setFullName((value) => value || user.name || '')
    setPhone((value) => value || (user.phone ? formatPhone(toLocalDigits(user.phone)) : ''))
  }, [ready, user])

  const errors = useMemo<Record<FieldKey, string>>(
    () => ({
      fullName:
        fullName.trim().length < 3 ? 'Enter your full name — at least 3 characters.' : '',
      phone: !toLocalDigits(phone)
        ? 'Enter your mobile number.'
        : !isValidPakistaniPhone(phone)
          ? 'Enter a valid Pakistani mobile, e.g. 0300-1234567.'
          : '',
      city: city ? '' : 'Select your delivery city.',
      address:
        address.trim().length < 12
          ? 'Enter your complete address — at least 12 characters.'
          : '',
      email: email.trim() && !EMAIL_RE.test(email.trim()) ? 'Enter a valid email address.' : '',
      payment: paymentMethod ? '' : 'Choose a payment method.',
    }),
    [fullName, phone, city, address, email, paymentMethod],
  )

  const memberPricing = isMember || addMembership
  const memberSubtotal = useMemo(
    () => lines.reduce((sum, line) => sum + line.memberPrice * line.qty, 0),
    [lines],
  )
  const effectiveSubtotal = memberPricing ? memberSubtotal : subtotal
  const potentialSaving = useMemo(
    () => lines.reduce((sum, line) => Math.max(0, line.regularPrice - line.memberPrice) * line.qty, 0),
    [lines],
  )

  const totals = computeTotals({
    subtotal: effectiveSubtotal,
    coupon,
    paymentMethod: paymentMethod ?? 'cod',
    isMember,
    addMembershipToOrder: addMembership,
  })
  const codTotals = computeTotals({
    subtotal: effectiveSubtotal,
    coupon,
    paymentMethod: 'cod',
    isMember,
    addMembershipToOrder: addMembership,
  })

  function showError(key: FieldKey) {
    return touched[key] || submitted ? errors[key] : ''
  }
  function markTouched(key: FieldKey) {
    setTouched((prev) => ({ ...prev, [key]: true }))
  }

  async function placeOrder() {
    setSubmitted(true)
    const hasErrors = Object.values(errors).some(Boolean)
    if (!paymentMethod || hasErrors || lines.length === 0) return

    setSubmitting(true)
    setOrderError('')
    try {
      const digits = toLocalDigits(phone)
      const payload: ApiOrderPayload = {
        customer: {
          fullName: fullName.trim(),
          phone: formatPhone(digits),
          city,
          address: address.trim(),
          ...(notes.trim() ? { notes: notes.trim() } : {}),
        },
        items: lines.map((line) => ({
          productId: line.productId,
          slug: line.slug,
          name: line.name,
          size: line.size,
          qty: line.qty,
          price: memberPricing ? line.memberPrice : line.regularPrice,
          regularPrice: line.regularPrice,
          memberPrice: line.memberPrice,
          image: line.image,
        })),
        paymentMethod,
        ...(coupon ? { couponCode: coupon.code } : {}),
        addMembershipToOrder: addMembership,
      }

      const order = await createOrder(payload)

      // Buying the Club upgrade grants the session membership right away.
      if (addMembership && !isMember) {
        try {
          await joinClub()
          await refresh()
        } catch {
          /* the order is placed regardless — membership reconciles later */
        }
      }

      clear()
      router.push(`/order-confirmed/${order.orderNumber}?phone=${encodeURIComponent(digits)}`)
    } catch {
      setOrderError(
        'We could not place your order just now. Your details are still here — please try again.',
      )
      setSubmitting(false)
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void placeOrder()
  }

  const empty = mounted && lines.length === 0 && !submitting

  return (
    <main className="bg-canvas text-ink">
      <div className="shell pb-32 pt-28 lg:pb-24 lg:pt-36">
        <motion.header
          initial={reduced ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE }}
          className="max-w-2xl"
        >
          <p className="eyebrow">Checkout · {isMember ? 'Club Member' : 'Guest'}</p>
          <h1 className="display mt-4 text-huge text-ink">Checkout</h1>
          <p className="mt-5 max-w-[52ch] leading-relaxed text-muted">
            No account needed. Enter your delivery details, choose how you&apos;d like to pay, and
            we&apos;ll take it from there.
          </p>
        </motion.header>

        {empty ? (
          <div className="mt-16 border-t border-line pt-16">
            <p className="display text-huge text-ink">Your bag is empty</p>
            <p className="mt-5 max-w-[46ch] leading-relaxed text-muted">
              Two lines, one wardrobe. Add a piece from the collection and check out in under a
              minute.
            </p>
            <Link href="/shop" className="btn-solid mt-8">
              Browse the collection
              <ArrowRight size={15} strokeWidth={1.6} />
            </Link>
          </div>
        ) : (
          <form
            onSubmit={onSubmit}
            noValidate
            className="mt-14 grid gap-14 lg:grid-cols-[1.6fr_1fr] lg:gap-16"
          >
            {/* ---------------- Left · form ---------------- */}
            <div className="flex flex-col gap-12">
              <section>
                <h2 className="eyebrow">01 · Delivery</h2>

                <div className="mt-7 grid gap-7">
                  <FieldRow htmlFor="fullName" label="Full Name" required error={showError('fullName')}>
                    <input
                      id="fullName"
                      name="name"
                      value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                      onBlur={() => markTouched('fullName')}
                      autoComplete="name"
                      aria-invalid={Boolean(showError('fullName'))}
                      placeholder="Ayesha Khan"
                      className="field"
                    />
                  </FieldRow>

                  <FieldRow
                    htmlFor="phone"
                    label="Phone"
                    required
                    error={showError('phone')}
                    hint="We'll use this to confirm delivery, in the format 03XX-XXXXXXX."
                  >
                    <input
                      id="phone"
                      name="tel"
                      value={phone}
                      onChange={(event) => setPhone(formatPhone(toLocalDigits(event.target.value)))}
                      onBlur={() => markTouched('phone')}
                      inputMode="tel"
                      autoComplete="tel"
                      spellCheck={false}
                      aria-invalid={Boolean(showError('phone'))}
                      placeholder="0300-1234567"
                      className="field"
                    />
                  </FieldRow>

                  <FieldRow htmlFor="city" label="City" required error={showError('city')}>
                    <select
                      id="city"
                      name="address-level2"
                      value={city}
                      onChange={(event) => setCity(event.target.value)}
                      onBlur={() => markTouched('city')}
                      aria-invalid={Boolean(showError('city'))}
                      className="field"
                    >
                      <option value="" disabled>
                        Select a city
                      </option>
                      {PAKISTAN_CITIES.map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </FieldRow>

                  <FieldRow
                    htmlFor="address"
                    label="Full Address"
                    required
                    error={showError('address')}
                    hint="House / flat number, street, area, and any landmark that helps the courier find you."
                  >
                    <textarea
                      id="address"
                      name="street-address"
                      value={address}
                      onChange={(event) => setAddress(event.target.value)}
                      onBlur={() => markTouched('address')}
                      rows={3}
                      autoComplete="street-address"
                      aria-invalid={Boolean(showError('address'))}
                      placeholder="House 12-B, Street 4, Block C, DHA Phase 5"
                      className="field resize-none"
                    />
                  </FieldRow>

                  <FieldRow
                    htmlFor="notes"
                    label="Order Notes (optional)"
                    hint="Anything the rider should know — gate code, calling before delivery, etc."
                  >
                    <input
                      id="notes"
                      name="notes"
                      value={notes}
                      onChange={(event) => setNotes(event.target.value)}
                      placeholder="Call before delivery"
                      className="field"
                    />
                  </FieldRow>

                  <FieldRow
                    htmlFor="email"
                    label="Email (optional)"
                    error={showError('email')}
                    hint="For an emailed copy of your receipt. Validated only if you add one."
                  >
                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      onBlur={() => markTouched('email')}
                      autoComplete="email"
                      spellCheck={false}
                      aria-invalid={Boolean(showError('email'))}
                      placeholder="you@vxswear.com"
                      className="field"
                    />
                  </FieldRow>
                </div>
              </section>

              {/* ---------------- Club membership ---------------- */}
              <section className="border-t border-line pt-12">
                <h2 className="eyebrow">02 · VXSWEAR Club</h2>

                {isMember ? (
                  <div className="mt-7 flex items-start gap-4 border border-line bg-surface/50 p-5">
                    <Crown size={18} strokeWidth={1.5} className="mt-0.5 shrink-0 text-bronze" />
                    <div>
                      <p className="font-sans text-[10px] uppercase tracking-wide2 text-bronze">
                        Club member
                      </p>
                      <p className="mt-1 text-[13px] leading-relaxed text-muted">
                        Member pricing is applied to every line automatically.
                        {potentialSaving > 0
                          ? ` You're saving ${formatPKR(potentialSaving)} on this order.`
                          : ''}
                      </p>
                    </div>
                  </div>
                ) : (
                  <label
                    className={cn(
                      'mt-7 flex cursor-pointer items-start gap-4 border p-5 transition-colors duration-500 ease-vxs',
                      addMembership
                        ? 'border-bronze bg-bronze/[0.07]'
                        : 'border-bronze/40 bg-bronze/[0.04] hover:border-bronze',
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={addMembership}
                      onChange={(event) => setAddMembership(event.target.checked)}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={cn(
                        'mt-0.5 grid h-5 w-5 shrink-0 place-items-center border transition-colors duration-300',
                        addMembership
                          ? 'border-bronze bg-bronze text-canvas'
                          : 'border-bronze/50 text-transparent',
                      )}
                    >
                      <Check size={12} strokeWidth={2.4} />
                    </span>
                    <span>
                      <span className="block font-display text-[16px] leading-tight text-ink">
                        Add VXSWEAR Club Membership ({formatPKR(CLUB_MEMBERSHIP_PRICE)}) &amp; Unlock
                        Member Prices Now
                      </span>
                      <span className="mt-1.5 block text-[13px] leading-relaxed text-muted">
                        Every line drops to member price instantly.
                        {potentialSaving > 0
                          ? ` You'd save ${formatPKR(potentialSaving)} on this bag.`
                          : ' A lifetime privilege, charged once.'}
                      </span>
                    </span>
                  </label>
                )}
              </section>

              {/* ---------------- Payment ---------------- */}
              <section className="border-t border-line pt-12">
                <h2 className="eyebrow">03 · Payment</h2>

                <div role="radiogroup" aria-label="Payment method" className="mt-7 grid gap-4">
                  <PaymentCard
                    selected={paymentMethod === 'cod'}
                    onSelect={() => setPaymentMethod('cod')}
                    title="Cash on Delivery (COD)"
                    subtitle="Pay in cash when your parcel arrives"
                  >
                    <p className="text-sm text-muted">
                      Pay {formatPKR(codTotals.total)} in cash to the courier.
                    </p>
                    <button
                      type="button"
                      onClick={() => setOtpOpen(true)}
                      className="mt-4 inline-flex items-center gap-2 font-sans text-[10px] uppercase tracking-wide2 text-bronze transition-opacity duration-500 hover:opacity-70"
                    >
                      <MessageCircle size={14} strokeWidth={1.5} />
                      Verify on WhatsApp
                    </button>
                  </PaymentCard>

                  <PaymentCard
                    selected={paymentMethod === 'online'}
                    onSelect={() => setPaymentMethod('online')}
                    title="Online Payment"
                    subtitle="PayFast · Safepay"
                  >
                    <p className="text-sm text-muted">
                      Card, wallet or bank transfer. {formatPKR(SHIPPING.onlinePrepaidDiscount)}{' '}
                      instant discount applied.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {ACCEPTED.map((method) => (
                        <span
                          key={method}
                          className="border border-line px-3 py-1 font-sans text-[9px] uppercase tracking-wide2 text-muted"
                        >
                          {method}
                        </span>
                      ))}
                    </div>
                  </PaymentCard>
                </div>

                {showError('payment') ? (
                  <p role="alert" className="mt-3 font-sans text-[10px] uppercase tracking-wide2 text-ink">
                    {showError('payment')}
                  </p>
                ) : null}
              </section>
            </div>

            {/* ---------------- Right · summary ---------------- */}
            <aside className="lg:sticky lg:top-24 lg:self-start">
              <OrderSummary
                paymentMethod={paymentMethod}
                isMember={isMember}
                addMembership={addMembership}
              />

              {orderError ? (
                <p
                  role="alert"
                  className="mt-5 border border-line px-5 py-4 font-sans text-[10px] uppercase tracking-wide2 text-ink"
                >
                  {orderError}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={submitting}
                className="btn-solid mt-6 hidden w-full justify-center lg:inline-flex"
              >
                {submitting ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" strokeWidth={1.6} />
                ) : (
                  <Lock className="h-4 w-4" strokeWidth={1.6} />
                )}
                {submitting ? 'Placing order' : 'Place Order'}
              </button>

              <p className="mt-5 hidden text-center font-sans text-[9px] uppercase tracking-wide2 text-muted lg:block">
                Secure checkout · COD available nationwide · 7-day returns
              </p>
            </aside>
          </form>
        )}
      </div>

      {/* ---------------- Mobile sticky bar ---------------- */}
      {mounted && lines.length > 0 ? (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line lg:hidden">
          <div className="glass flex items-center justify-between gap-4 px-5 py-3.5">
            <div className="min-w-0">
              <p className="font-sans text-[9px] uppercase tracking-wide2 text-muted">Total</p>
              <p className="truncate font-display text-lg text-ink">{formatPKR(totals.total)}</p>
            </div>
            <button
              type="button"
              onClick={() => void placeOrder()}
              disabled={submitting}
              className="btn-solid shrink-0"
            >
              {submitting ? (
                <LoaderCircle className="h-4 w-4 animate-spin" strokeWidth={1.6} />
              ) : (
                <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
              )}
              {submitting ? 'Placing' : 'Place Order'}
            </button>
          </div>
        </div>
      ) : null}

      <CodOtpModal
        open={otpOpen}
        onClose={() => setOtpOpen(false)}
        phone={toLocalDigits(phone) ? formatPhone(toLocalDigits(phone)) : undefined}
      />
    </main>
  )
}

/* ------------------------------------------------------------------ */

function PaymentCard({
  selected,
  onSelect,
  title,
  subtitle,
  children,
}: {
  selected: boolean
  onSelect: () => void
  title: string
  subtitle: string
  children: ReactNode
}) {
  return (
    <div
      role="radio"
      aria-checked={selected}
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onSelect()
        }
      }}
      className={cn(
        'cursor-pointer border p-5 transition-colors duration-500 ease-vxs sm:p-6',
        selected ? 'border-ink' : 'border-line hover:border-ink/40',
      )}
    >
      <div className="flex items-start gap-4">
        <span
          aria-hidden="true"
          className={cn(
            'mt-0.5 grid h-5 w-5 shrink-0 place-items-center border transition-colors duration-300',
            selected ? 'border-ink bg-ink text-canvas' : 'border-line text-transparent',
          )}
        >
          <Check size={12} strokeWidth={2.4} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-[16px] leading-tight text-ink">{title}</p>
          <p className="mt-1 font-sans text-[10px] uppercase tracking-wide2 text-muted">
            {subtitle}
          </p>
        </div>
      </div>
      <div className="mt-4 pl-9">{children}</div>
    </div>
  )
}

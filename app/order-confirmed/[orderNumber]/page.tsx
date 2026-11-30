'use client'

import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Check, CreditCard, MapPin, MessageCircle, Truck } from 'lucide-react'
import SmartImage from '@/components/SmartImage'
import { OrderTimeline } from '@/components/OrderTimeline'
import { ensureDemoOrders, trackOrder } from '@/lib/api'
import { formatPKR, isoDate } from '@/lib/utils'
import type { Order } from '@/lib/types'

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]
const SUPPORT_PHONE = '923082768726'

export default function OrderConfirmedPage({ params }: { params: { orderNumber: string } }) {
  return (
    <Suspense fallback={<Confirming />}>
      <OrderConfirmed orderNumber={params.orderNumber} />
    </Suspense>
  )
}

function OrderConfirmed({ orderNumber }: { orderNumber: string }) {
  const searchParams = useSearchParams()
  const phone = searchParams.get('phone') ?? ''
  const [loading, setLoading] = useState(true)
  const [order, setOrder] = useState<Order | null>(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    ensureDemoOrders()
    trackOrder(orderNumber, phone)
      .then((found) => {
        if (!active) return
        setOrder(found)
        setLoading(false)
      })
      .catch(() => {
        if (!active) return
        setOrder(null)
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [orderNumber, phone])

  if (loading) return <Confirming />
  if (!order) return <NotFound orderNumber={orderNumber} />
  return <Confirmation order={order} />
}

/* ------------------------------------------------------------------ */

function Confirming() {
  const reduced = useReducedMotion()

  return (
    <main className="bg-canvas text-ink">
      <div className="shell flex min-h-[70vh] flex-col justify-center">
        <p className="eyebrow">Order Confirmation</p>
        <p className="mt-7 font-sans text-[10px] uppercase tracking-wide2 text-muted">
          Confirming…
        </p>
        <motion.div
          aria-hidden="true"
          className="mt-8 h-px w-44 origin-left bg-bronze"
          initial={reduced ? false : { scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.8, ease: EASE }}
        />
      </div>
    </main>
  )
}

function NotFound({ orderNumber }: { orderNumber: string }) {
  const reduced = useReducedMotion()

  return (
    <main className="bg-canvas text-ink">
      <div className="shell flex min-h-[70vh] flex-col justify-center">
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE }}
          className="max-w-2xl"
        >
          <p className="eyebrow">Order Confirmation</p>
          <h1 className="display mt-5 text-huge text-ink">Thank you</h1>
          <p className="mt-6 max-w-[48ch] leading-relaxed text-muted">
            We couldn&apos;t pull up the full details for order{' '}
            <span className="text-ink">{orderNumber}</span> right now — but if you just placed it,
            it&apos;s safely with us and a confirmation is on its way.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link href="/track-order" className="btn-solid">
              Track order
              <ArrowRight size={15} strokeWidth={1.6} />
            </Link>
            <Link href="/shop" className="btn-outline">
              Continue shopping
            </Link>
          </div>
        </motion.div>
      </div>
    </main>
  )
}

function Confirmation({ order }: { order: Order }) {
  const reduced = useReducedMotion()

  const paymentLabel =
    order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment (PayFast · Safepay)'
  const waText = encodeURIComponent(
    `Hi VXSWEAR, I've just placed order ${order.orderNumber}. I'd like to confirm the details.`,
  )
  const waHref = `https://wa.me/${SUPPORT_PHONE}?text=${waText}`

  const rise = (delay: number) => ({
    initial: reduced ? (false as const) : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, ease: EASE, delay: reduced ? 0 : delay },
  })

  return (
    <main className="bg-canvas text-ink">
      <div className="shell pb-24 pt-32 lg:pt-36">
        <motion.header {...rise(0)}>
          <p className="eyebrow">Order Confirmation</p>
          <h1 className="display mt-5 text-mega text-ink">Order Placed</h1>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <motion.span
              initial={reduced ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: EASE, delay: reduced ? 0 : 0.2 }}
              className="inline-flex items-center gap-2 border border-bronze px-4 py-1.5 font-sans text-[10px] uppercase tracking-wide2 text-bronze"
            >
              <Check size={14} strokeWidth={2.2} />
              Confirmed
            </motion.span>
            <span className="font-sans text-[11px] uppercase tracking-wide2 text-ink">
              {order.orderNumber}
            </span>
            <span className="font-sans text-[11px] uppercase tracking-wide2 text-muted">
              Placed {isoDate(order.createdAt)}
            </span>
          </div>
        </motion.header>

        <motion.div
          aria-hidden="true"
          className="mt-14 h-px origin-left bg-line"
          initial={reduced ? false : { scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1, ease: EASE, delay: reduced ? 0 : 0.15 }}
        />

        <div className="mt-14 grid gap-14 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
          {/* ---------------- Details + items ---------------- */}
          <div>
            <dl className="grid gap-8 border-b border-line pb-10 sm:grid-cols-3">
              <div>
                <dt className="eyebrow flex items-center gap-2">
                  <MapPin size={13} strokeWidth={1.5} className="text-bronze" />
                  Delivery to
                </dt>
                <dd className="mt-3 text-sm text-ink">{order.customer.fullName}</dd>
                <dd className="mt-1 text-sm text-muted">{order.customer.address}</dd>
                <dd className="mt-1 font-sans text-[10px] uppercase tracking-wide2 text-muted">
                  {order.customer.city}
                </dd>
              </div>

              <div>
                <dt className="eyebrow flex items-center gap-2">
                  <CreditCard size={13} strokeWidth={1.5} className="text-bronze" />
                  Payment
                </dt>
                <dd className="mt-3 text-sm text-ink">{paymentLabel}</dd>
                {order.couponCode ? (
                  <dd className="mt-1 font-sans text-[10px] uppercase tracking-wide2 text-bronze">
                    {order.couponCode} applied
                  </dd>
                ) : null}
              </div>

              <div>
                <dt className="eyebrow flex items-center gap-2">
                  <Truck size={13} strokeWidth={1.5} className="text-bronze" />
                  Estimated delivery
                </dt>
                <dd className="mt-3 text-sm text-muted">
                  Karachi, Lahore &amp; Islamabad within 2–3 working days; elsewhere 3–5.
                </dd>
              </div>
            </dl>

            <h2 className="mt-10 eyebrow">Items</h2>
            <ul className="mt-5 divide-y divide-line border-t border-line">
              {order.items.map((item) => (
                <li key={`${item.slug}-${item.size}`} className="flex items-center gap-4 py-5">
                  <SmartImage
                    src={item.image}
                    alt={item.name}
                    prompt={`VXSWEAR ${item.name} editorial product photograph, size ${item.size}`}
                    className="h-[96px] w-[76px] shrink-0"
                    sizes="76px"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-[15px] leading-tight text-ink">{item.name}</p>
                    <p className="mt-1 font-sans text-[10px] uppercase tracking-wide2 text-muted">
                      Size {item.size} · Qty {item.qty}
                    </p>
                  </div>
                  <p className="font-sans text-[13px] text-ink">
                    {formatPKR(item.price * item.qty)}
                  </p>
                </li>
              ))}
            </ul>

            <dl className="mt-6 space-y-3 border-t border-line pt-6 font-sans text-[12px]">
              <div className="flex items-center justify-between text-muted">
                <dt>Subtotal</dt>
                <dd className="text-ink">{formatPKR(order.subtotal)}</dd>
              </div>
              <div className="flex items-center justify-between text-muted">
                <dt>Delivery</dt>
                <dd className="text-ink">
                  {order.shipping === 0 ? 'Complimentary' : formatPKR(order.shipping)}
                </dd>
              </div>
              {order.membershipFee ? (
                <div className="flex items-center justify-between text-bronze">
                  <dt>VXSWEAR Club membership</dt>
                  <dd>{formatPKR(order.membershipFee)}</dd>
                </div>
              ) : null}
              {order.discount > 0 ? (
                <div className="flex items-center justify-between text-bronze">
                  <dt>Discount</dt>
                  <dd>− {formatPKR(order.discount)}</dd>
                </div>
              ) : null}
              <div className="mt-2 flex items-baseline justify-between border-t border-line pt-3">
                <dt className="font-sans text-[10px] uppercase tracking-wide2 text-muted">Total</dt>
                <dd className="font-display text-[22px] leading-none text-ink">
                  {formatPKR(order.total)}
                </dd>
              </div>
            </dl>
          </div>

          {/* ---------------- Status + support ---------------- */}
          <aside>
            <h2 className="eyebrow">Status</h2>
            <div className="mt-6">
              <OrderTimeline status={order.status} timeline={order.timeline} />
            </div>

            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline mt-10 w-full justify-center"
            >
              <MessageCircle size={15} strokeWidth={1.5} />
              Chat on WhatsApp
            </a>
            <Link
              href="/shop"
              className="mt-4 block w-full text-center font-sans text-[10px] uppercase tracking-wide2 text-muted transition-colors duration-500 hover:text-ink"
            >
              Continue shopping
            </Link>
          </aside>
        </div>
      </div>
    </main>
  )
}

'use client'

import { useEffect, useState, type FormEvent } from 'react'
import Image from 'next/image'
import { motion, useReducedMotion } from 'framer-motion'
import { CircleAlert, CreditCard, LoaderCircle, MapPin, Package, Search, Truck } from 'lucide-react'
import { PageShell } from '@/components/PageShell'
import { OrderTimeline } from '@/components/OrderTimeline'
import { ensureDemoOrders, trackOrder } from '@/lib/api'
import { formatPKR, isoDate, ORDER_STATUS_LABEL } from '@/lib/utils'
import type { Order } from '@/lib/types'

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]
const ORDER_NUMBER_PATTERN = /^vxs-\d{5,}$/i

const DEMO_ORDER = 'VXS-48211'
const DEMO_PHONE = '0300-1234561'

function paymentLabel(order: Order) {
  return order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment'
}

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState('')
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [order, setOrder] = useState<Order | null>(null)

  useEffect(() => {
    ensureDemoOrders()
  }, [])

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const number = orderNumber.trim()
    const contact = phone.trim()

    if (!number || !contact) {
      setOrder(null)
      setError('Enter both your order number and the phone number used at checkout.')
      return
    }
    if (!ORDER_NUMBER_PATTERN.test(number)) {
      setOrder(null)
      setError('Order numbers look like VXS-48211. Please check yours and try again.')
      return
    }
    if (contact.replace(/\D/g, '').length < 10) {
      setOrder(null)
      setError('Enter the full phone number you used at checkout, for example 0300-1234561.')
      return
    }

    setLoading(true)
    setError(null)
    try {
      const found = await trackOrder(number, contact)
      if (!found) {
        setOrder(null)
        setError('We could not find that order. Check the number and the phone used at checkout.')
      } else {
        setOrder(found)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <PageShell
      eyebrow="Client Care"
      title="Track Order"
      width="wide"
      icon={<Search className="h-4 w-4" strokeWidth={1.5} />}
    >
      <div className="max-w-3xl">
        <p className="leading-relaxed text-muted">
          Enter the order number from your confirmation and the phone number you used at checkout.
        </p>
        <p className="mt-3 font-sans text-[10px] uppercase tracking-wide2 text-muted">
          Try the demo order — {DEMO_ORDER} · {DEMO_PHONE}
        </p>

        <form onSubmit={onSubmit} className="mt-10 grid gap-7 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <label className="block">
            <span className="label">Order Number</span>
            <input
              value={orderNumber}
              onChange={(event) => setOrderNumber(event.target.value)}
              placeholder="VXS-48211"
              autoComplete="off"
              spellCheck={false}
              className="field"
            />
          </label>

          <label className="block">
            <span className="label">Phone</span>
            <input
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="0300-1234561"
              inputMode="tel"
              autoComplete="tel"
              spellCheck={false}
              className="field"
            />
          </label>

          <button type="submit" disabled={loading} className="btn-solid justify-center sm:mb-px">
            {loading ? (
              <LoaderCircle className="h-4 w-4 animate-spin" strokeWidth={1.5} />
            ) : (
              <Search className="h-4 w-4" strokeWidth={1.5} />
            )}
            <span>{loading ? 'Tracing' : 'Track'}</span>
          </button>
        </form>

        {loading ? (
          <p role="status" className="mt-10 font-sans text-[10px] uppercase tracking-wide2 text-muted">
            Tracing…
          </p>
        ) : null}

        {error && !loading ? (
          <p
            role="alert"
            className="mt-10 flex items-start gap-3 border border-line px-5 py-4 font-sans text-[10px] uppercase tracking-wide2 text-ink"
          >
            <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-bronze" strokeWidth={1.5} />
            <span>{error}</span>
          </p>
        ) : null}

        {order && !loading ? <OrderResult order={order} /> : null}
      </div>
    </PageShell>
  )
}

function OrderResult({ order }: { order: Order }) {
  const reduce = useReducedMotion()

  return (
    <motion.section
      initial={reduce ? (false as const) : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: EASE }}
      className="mt-14 border-t border-line pt-10"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Order</p>
          <p className="mt-2 font-display text-3xl leading-tight text-ink md:text-4xl">
            {order.orderNumber}
          </p>
        </div>
        <span className="border border-bronze px-4 py-1.5 font-sans text-[10px] uppercase tracking-wide2 text-bronze">
          {ORDER_STATUS_LABEL[order.status]}
        </span>
      </div>

      <dl className="mt-10 grid gap-8 border-t border-line pt-8 sm:grid-cols-3">
        <div>
          <dt className="flex items-center gap-2 font-sans text-[10px] uppercase tracking-wide2 text-muted">
            <Package className="h-3.5 w-3.5" strokeWidth={1.5} /> Placed
          </dt>
          <dd className="mt-2 text-sm text-ink">{isoDate(order.createdAt)}</dd>
        </div>
        <div>
          <dt className="flex items-center gap-2 font-sans text-[10px] uppercase tracking-wide2 text-muted">
            <CreditCard className="h-3.5 w-3.5" strokeWidth={1.5} /> Payment
          </dt>
          <dd className="mt-2 text-sm text-ink">{paymentLabel(order)}</dd>
        </div>
        <div>
          <dt className="flex items-center gap-2 font-sans text-[10px] uppercase tracking-wide2 text-muted">
            <MapPin className="h-3.5 w-3.5" strokeWidth={1.5} /> Delivery city
          </dt>
          <dd className="mt-2 text-sm text-ink">{order.customer.city}</dd>
        </div>
      </dl>

      <div className="mt-12 grid gap-12 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <h3 className="eyebrow">Items</h3>
          <ul className="mt-6 divide-y divide-line border-t border-line">
            {order.items.map((item) => (
              <li key={`${item.slug}-${item.size}`} className="flex items-center gap-5 py-5">
                <Image
                  src={item.image}
                  alt={item.name}
                  width={72}
                  height={90}
                  unoptimized
                  className="h-[90px] w-[72px] shrink-0 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[15px] leading-tight text-ink">{item.name}</p>
                  <p className="mt-1 font-sans text-[10px] uppercase tracking-wide2 text-muted">
                    Size {item.size} · Qty {item.qty}
                  </p>
                </div>
                <p className="font-sans text-sm text-ink">{formatPKR(item.price * item.qty)}</p>
              </li>
            ))}
          </ul>

          <dl className="mt-6 space-y-3 border-t border-line pt-6 font-sans text-[12px]">
            <div className="flex items-center justify-between">
              <dt className="text-muted">Subtotal</dt>
              <dd className="text-ink">{formatPKR(order.subtotal)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted">Delivery</dt>
              <dd className="text-ink">
                {order.shipping === 0 ? 'Complimentary' : formatPKR(order.shipping)}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted">Discount</dt>
              <dd className="text-bronze">
                {order.discount > 0 ? `− ${formatPKR(order.discount)}` : formatPKR(0)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between border-t border-line pt-3">
              <dt className="font-sans text-[10px] uppercase tracking-wide2 text-muted">Total</dt>
              <dd className="font-display text-[22px] leading-none text-ink">
                {formatPKR(order.total)}
              </dd>
            </div>
          </dl>
        </div>

        <div>
          <h3 className="eyebrow">Status</h3>
          <div className="mt-6">
            <OrderTimeline status={order.status} timeline={order.timeline} />
          </div>

          {order.trackingId ? (
            <p className="mt-8 flex items-center gap-3 border-t border-line pt-6 font-sans text-[10px] uppercase tracking-wide2 text-muted">
              <Truck className="h-4 w-4 text-bronze" strokeWidth={1.5} />
              <span>Courier tracking ID: {order.trackingId}</span>
            </p>
          ) : null}
        </div>
      </div>
    </motion.section>
  )
}

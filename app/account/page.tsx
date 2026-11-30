'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Check, LogOut } from 'lucide-react'
import { PageShell } from '@/components/PageShell'
import { useAuth } from '@/components/providers/AuthProvider'
import { ensureDemoOrders, localOrders } from '@/lib/api'
import { formatPKR, isoDate, ORDER_STATUS_LABEL } from '@/lib/utils'
import type { Customer, Order } from '@/lib/types'

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

export default function AccountPage() {
  const router = useRouter()
  const { user, ready, isMember, signOut } = useAuth()
  const reduce = useReducedMotion()

  const [orders, setOrders] = useState<Order[]>([])

  // Protected route — bounce guests to sign in once auth has hydrated.
  useEffect(() => {
    if (ready && !user) router.replace('/auth/login')
  }, [ready, user, router])

  useEffect(() => {
    if (!ready || !user) return
    ensureDemoOrders()
    const all = localOrders()
    const phone = (user.phone ?? '').replace(/\D/g, '')
    const name = user.name.trim().toLowerCase()
    const hasKey = Boolean(phone) || Boolean(name)

    const mine = hasKey
      ? all.filter((order) => {
          const orderPhone = order.customer.phone.replace(/\D/g, '')
          const orderName = order.customer.fullName.trim().toLowerCase()
          const phoneMatch = Boolean(phone) && Boolean(orderPhone) && orderPhone.endsWith(phone.slice(-10))
          const nameMatch = Boolean(name) && orderName === name
          return phoneMatch || nameMatch
        })
      : all

    // Only ever show the signed-in customer's own orders.
    setOrders(mine)
  }, [ready, user])

  async function handleSignOut() {
    await signOut()
    router.push('/')
  }

  if (!ready || !user) return null

  // `address` is optional profile data on the session (absent for most accounts).
  const address = (user as { address?: Customer }).address

  const rise = (delay = 0) => ({
    initial: reduce ? (false as const) : { opacity: 0, y: 18 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-10%' },
    transition: { duration: 0.9, ease: EASE, delay: reduce ? 0 : delay },
  })

  return (
    <PageShell eyebrow="Your Account" title="Account" width="wide">
      <div className="grid gap-14 border-b border-line pb-14 lg:grid-cols-2 lg:gap-20">
        {/* ---------------- Membership ---------------- */}
        <motion.section {...rise(0)}>
          <p className="eyebrow">Membership</p>

          {isMember ? (
            <>
              <span className="mt-6 inline-flex items-center gap-3 border border-bronze px-5 py-3 font-sans text-[11px] uppercase tracking-wide2 text-bronze">
                <Check size={15} strokeWidth={1.8} />
                VXSWEAR Club Member
              </span>
              <p className="mt-6 max-w-[46ch] text-[15px] leading-[1.8] text-muted">
                Member pricing is active across every piece in the house. Your Club rate is applied
                automatically wherever you are signed in.
              </p>
            </>
          ) : (
            <>
              <span className="mt-6 inline-flex items-center border border-line px-5 py-3 font-sans text-[11px] uppercase tracking-wide2 text-muted">
                Not a member
              </span>
              <p className="mt-6 max-w-[46ch] text-[15px] leading-[1.8] text-muted">
                Join the VXSWEAR Club for lifetime member pricing on everything — a one-time
                Rs. 300.
              </p>
              <Link href="/membership" className="btn-acid mt-7">
                Join the Club
                <ArrowRight size={15} strokeWidth={1.8} />
              </Link>
            </>
          )}
        </motion.section>

        {/* ---------------- Profile ---------------- */}
        <motion.section {...rise(0.08)}>
          <p className="eyebrow">Profile</p>

          <dl className="mt-6 grid gap-7 sm:grid-cols-2">
            <div>
              <dt className="label">Name</dt>
              <dd className="text-[15px] text-ink">{user.name}</dd>
            </div>
            <div>
              <dt className="label">Email</dt>
              <dd className="break-all text-[15px] text-ink">{user.email}</dd>
            </div>
            <div>
              <dt className="label">Phone</dt>
              <dd className="text-[15px] text-ink">{user.phone ?? '—'}</dd>
            </div>
          </dl>

          {address ? (
            <div className="mt-8 border-t border-line pt-6">
              <p className="label">Default address</p>
              <p className="text-[15px] leading-[1.8] text-ink">
                {address.address}
                <br />
                {address.city}
              </p>
              {address.notes ? (
                <p className="mt-2 font-sans text-[13px] text-muted">{address.notes}</p>
              ) : null}
            </div>
          ) : null}

          <button
            type="button"
            onClick={handleSignOut}
            className="btn-outline mt-9"
          >
            <LogOut size={15} strokeWidth={1.8} />
            Sign Out
          </button>
        </motion.section>
      </div>

      {/* ---------------- Order history ---------------- */}
      <motion.section {...rise(0)} className="mt-14">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <p className="eyebrow">Order History</p>
          <span className="font-sans text-[11px] uppercase tracking-wide2 text-muted">
            {orders.length} {orders.length === 1 ? 'order' : 'orders'}
          </span>
        </div>

        {orders.length === 0 ? (
          <div className="mt-8 border-t border-line pt-8">
            <p className="display text-3xl text-ink">No orders yet</p>
            <p className="mt-4 max-w-[46ch] text-muted">
              When you place an order it will appear here, with its status and details.
            </p>
            <Link href="/shop" className="btn-outline mt-8">
              Browse the collection
              <ArrowRight size={15} strokeWidth={1.8} />
            </Link>
          </div>
        ) : (
          <ul className="mt-8 border-t border-line">
            {orders.map((order) => {
              const items = order.items.reduce((sum, item) => sum + item.qty, 0)
              return (
                <li
                  key={order._id}
                  className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-b border-line py-6"
                >
                  <div className="min-w-0">
                    <p className="font-display text-[17px] uppercase tracking-tight text-ink">
                      {order.orderNumber}
                    </p>
                    <p className="mt-1.5 font-sans text-[11px] uppercase tracking-wide2 text-muted">
                      {isoDate(order.createdAt)} · {items} {items === 1 ? 'item' : 'items'}
                    </p>
                  </div>

                  <div className="flex items-center gap-8">
                    <span className="font-sans text-[15px] text-ink">
                      {formatPKR(order.total)}
                    </span>
                    <span className="w-[8.5rem] border border-line px-4 py-2 text-center font-sans text-[10px] uppercase tracking-wide2 text-muted">
                      {ORDER_STATUS_LABEL[order.status]}
                    </span>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </motion.section>
    </PageShell>
  )
}

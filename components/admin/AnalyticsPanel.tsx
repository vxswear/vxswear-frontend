'use client'

import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import Reveal from '@/components/Reveal'
import StatTile from './StatTile'
import { cn, COLLECTION_LABEL, formatPKR, ORDER_STATUS_LABEL, VIBE_LABEL } from '@/lib/utils'
import { VXS_COUPONS } from '@/lib/catalog'
import type { AdminStats } from '@/lib/api'
import type { Coupon, OrderStatus } from '@/lib/types'

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1]

const STATUSES: OrderStatus[] = ['pending', 'confirmed', 'dispatched', 'delivered', 'returned']

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1'

/** Read-only coupon lookup — the API first, bundled catalog as a fallback. */
async function fetchCoupons(): Promise<Coupon[]> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 2500)
  try {
    const res = await fetch(`${API_BASE}/admin/coupons`, {
      credentials: 'include',
      cache: 'no-store',
      signal: controller.signal,
    })
    const body = await res.json().catch(() => null)
    const data = (body?.data ?? body) as Coupon[] | undefined
    if (Array.isArray(data) && data.length > 0) return data
    throw new Error('bad payload')
  } catch {
    return VXS_COUPONS
  } finally {
    clearTimeout(timer)
  }
}

function collectionLabel(key: string) {
  return COLLECTION_LABEL[key as keyof typeof COLLECTION_LABEL] ?? VIBE_LABEL[key] ?? key
}

export default function AnalyticsPanel({ stats }: { stats: AdminStats }) {
  const reduced = useReducedMotion()
  const empty = stats.orders === 0

  const onlineShare = 100 - stats.codShare
  const topMax = stats.topProducts.reduce((m, p) => Math.max(m, p.revenue), 0)
  const dailyMax = stats.daily.reduce((m, d) => Math.max(m, d.revenue), 0)
  const collectionEntries = Object.entries(stats.collectionBreakdown ?? {})
  const collectionMax = collectionEntries.reduce((m, [, units]) => Math.max(m, units), 0)

  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [couponsLoading, setCouponsLoading] = useState(true)

  useEffect(() => {
    let active = true
    fetchCoupons()
      .then((list) => {
        if (active) setCoupons(list)
      })
      .finally(() => {
        if (active) setCouponsLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="space-y-16">
      <div className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-3">
        <StatTile label="Total Revenue" value={formatPKR(stats.revenue)} accent />
        <StatTile label="Total Orders" value={String(stats.orders)} />
        <StatTile label="Active Club Members" value={String(stats.clubMembers)} hint="VXSWEAR Club" />
        <StatTile label="Units Sold" value={String(stats.unitsSold)} />
        <StatTile label="Avg Order Value" value={formatPKR(stats.avgOrderValue)} />
        <StatTile label="COD Orders" value={String(stats.codOrders)} hint={`${stats.codShare}% of orders`} />
        <StatTile
          label="Prepaid Orders"
          value={String(stats.onlineOrders)}
          hint={`${onlineShare}% of orders`}
        />
      </div>

      <Reveal>
        <Panel title="Payment Mix · COD vs Prepaid" empty={empty}>
          <div className="h-3 w-full overflow-hidden bg-line/15">
            <motion.div
              className="h-full bg-accent"
              initial={reduced ? (false as const) : { width: 0 }}
              whileInView={{ width: `${stats.codShare}%` }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease: EASE }}
            />
          </div>
          <div className="mt-3 flex items-center justify-between font-sans text-[10px] uppercase tracking-[0.18em]">
            <span className="text-accent">COD {stats.codShare}%</span>
            <span className="text-muted">Prepaid {onlineShare}%</span>
          </div>
        </Panel>
      </Reveal>

      <Reveal>
        <Panel title="Status Breakdown" empty={empty}>
          <ul className="space-y-3">
            {STATUSES.map((status) => {
              const count = stats.statusBreakdown[status] ?? 0
              const pct = stats.orders ? Math.round((count / stats.orders) * 100) : 0
              return (
                <li key={status} className="flex items-center gap-4">
                  <span className="w-28 shrink-0 font-sans text-[10px] uppercase tracking-[0.18em] text-muted">
                    {ORDER_STATUS_LABEL[status]}
                  </span>
                  <span className="h-1.5 flex-1 overflow-hidden bg-line/15">
                    <motion.span
                      className="block h-full bg-ink/70"
                      initial={reduced ? (false as const) : { width: 0 }}
                      whileInView={{ width: `${pct}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, ease: EASE }}
                    />
                  </span>
                  <span className="w-10 shrink-0 text-right font-sans text-[12px] tabular-nums text-ink">
                    {count}
                  </span>
                </li>
              )
            })}
          </ul>
        </Panel>
      </Reveal>

      <Reveal>
        <Panel title="Collection Breakdown" empty={empty || collectionEntries.length === 0}>
          <ul className="space-y-3">
            {collectionEntries.map(([line, units]) => {
              const pct = collectionMax ? Math.round((units / collectionMax) * 100) : 0
              return (
                <li key={line} className="flex items-center gap-4">
                  <span className="w-28 shrink-0 font-sans text-[10px] uppercase tracking-[0.18em] text-muted">
                    {collectionLabel(line)}
                  </span>
                  <span className="h-1.5 flex-1 overflow-hidden bg-line/15">
                    <motion.span
                      className="block h-full bg-accent"
                      initial={reduced ? (false as const) : { width: 0 }}
                      whileInView={{ width: `${pct}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, ease: EASE }}
                    />
                  </span>
                  <span className="w-12 shrink-0 text-right font-sans text-[12px] tabular-nums text-ink">
                    {units}
                  </span>
                </li>
              )
            })}
          </ul>
          <p className="mt-4 font-sans text-[10px] uppercase tracking-[0.18em] text-muted">
            Units sold by collection line
          </p>
        </Panel>
      </Reveal>

      <Reveal>
        <Panel title="Top Products by Revenue" empty={stats.topProducts.length === 0}>
          <ul className="space-y-5">
            {stats.topProducts.map((product) => {
              const pct = topMax ? Math.round((product.revenue / topMax) * 100) : 0
              return (
                <li key={product.name}>
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="truncate text-[13px] text-ink">{product.name}</span>
                    <span className="shrink-0 font-sans text-[12px] tabular-nums text-ink">
                      {formatPKR(product.revenue)}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <span className="h-1.5 flex-1 overflow-hidden bg-line/15">
                      <motion.span
                        className="block h-full bg-accent"
                        initial={reduced ? (false as const) : { width: 0 }}
                        whileInView={{ width: `${pct}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, ease: EASE }}
                      />
                    </span>
                    <span className="w-16 shrink-0 text-right font-sans text-[10px] uppercase tracking-[0.16em] text-muted">
                      {product.units} units
                    </span>
                  </div>
                </li>
              )
            })}
          </ul>
        </Panel>
      </Reveal>

      <Reveal>
        <Panel title="Revenue · Last 14 Days" empty={stats.daily.length === 0}>
          <div className="flex items-end gap-1.5">
            {stats.daily.map((day) => {
              const pct = dailyMax ? Math.round((day.revenue / dailyMax) * 100) : 0
              return (
                <div key={day.date} className="flex min-w-0 flex-1 flex-col items-center gap-2">
                  <div className="flex h-40 w-full items-end" title={`${day.date} · ${formatPKR(day.revenue)}`}>
                    <motion.div
                      className="w-full bg-accent"
                      initial={reduced ? (false as const) : { height: 0 }}
                      whileInView={{ height: `${pct}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, ease: EASE }}
                      style={{ minHeight: day.revenue > 0 ? 2 : 0 }}
                    />
                  </div>
                  <span className="font-sans text-[9px] tracking-[0.05em] text-muted">
                    {day.date.slice(5)}
                  </span>
                </div>
              )
            })}
          </div>
        </Panel>
      </Reveal>

      <Reveal>
        <Panel title="Coupon Manager" empty={false}>
          <p className="mb-5 font-sans text-[10px] uppercase tracking-[0.18em] text-muted">
            Informational — read-only list of active promotions.
          </p>
          {couponsLoading ? (
            <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-muted">Loading coupons…</p>
          ) : coupons.length === 0 ? (
            <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-muted">No coupons configured.</p>
          ) : (
            <ul className="border-t border-line/15">
              {coupons.map((coupon) => (
                <li
                  key={coupon.code}
                  className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-line/10 py-3.5"
                >
                  <span className="font-sans text-[13px] uppercase tracking-[0.14em] text-ink">
                    {coupon.code}
                  </span>
                  <span className="min-w-0 flex-1 text-[12px] text-muted">{coupon.label}</span>
                  <span className="font-sans text-[10px] uppercase tracking-[0.18em] text-muted">
                    {coupon.type === 'percent' ? `${coupon.value}% off` : `${formatPKR(coupon.value)} off`}
                  </span>
                  <span className="font-sans text-[10px] uppercase tracking-[0.18em] text-muted">
                    min {formatPKR(coupon.minSubtotal)}
                  </span>
                  <span
                    className={cn(
                      'border px-2.5 py-0.5 font-sans text-[9px] uppercase tracking-[0.18em]',
                      coupon.active ? 'border-bronze text-bronze' : 'border-line/30 text-muted',
                    )}
                  >
                    {coupon.active ? 'Active' : 'Off'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </Reveal>
    </div>
  )
}

function Panel({
  title,
  empty,
  emptyText = 'No data yet',
  children,
}: {
  title: string
  empty: boolean
  emptyText?: string
  children: React.ReactNode
}) {
  return (
    <section className="border-t border-line/15 pt-8">
      <h3 className="eyebrow">{title}</h3>
      <div className={cn('mt-6', empty && 'py-6')}>
        {empty ? (
          <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-muted">{emptyText}</p>
        ) : (
          children
        )}
      </div>
    </section>
  )
}

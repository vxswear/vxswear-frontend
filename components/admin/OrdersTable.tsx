'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ChevronDown, CircleAlert, LoaderCircle } from 'lucide-react'
import { OrderTimeline } from '@/components/OrderTimeline'
import StatTile from './StatTile'
import { computeStats, updateOrderStatus } from '@/lib/api'
import { cn, COLLECTION_LABEL, formatPKR, isoDate, ORDER_STATUS_LABEL, VIBE_LABEL } from '@/lib/utils'
import type { Order, OrderStatus } from '@/lib/types'

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1]

const STATUSES: OrderStatus[] = ['pending', 'confirmed', 'dispatched', 'delivered', 'returned']

interface CellData {
  label: string
  main: string
  sub?: string
  mono?: boolean
}

function statusTone(status: OrderStatus) {
  switch (status) {
    case 'delivered':
      return 'border-accent/60 text-accent'
    case 'dispatched':
      return 'border-ink/40 text-ink'
    case 'returned':
      return 'border-line/25 text-muted'
    default:
      return 'border-line/30 text-ink'
  }
}

function orderCells(order: Order): CellData[] {
  const units = order.items.reduce((n, i) => n + i.qty, 0)
  const first = order.items[0]
  const extra = order.items.length - 1
  const mix = order.collectionMix ?? order.vibeMix ?? {}
  const collections = Object.keys(mix)
    .map((line) => COLLECTION_LABEL[line as keyof typeof COLLECTION_LABEL] ?? VIBE_LABEL[line] ?? line)
    .join(' · ')
  return [
    { label: 'Order', main: order.orderNumber, mono: true },
    {
      label: 'Customer',
      main: order.customer.fullName,
      sub: `${order.customer.phone} · ${order.customer.city}`,
    },
    {
      label: 'Items',
      main: first ? first.name : '—',
      sub: `${extra > 0 ? `+${extra} more · ` : ''}${units} unit${units === 1 ? '' : 's'}`,
    },
    { label: 'Collection', main: collections || '—' },
    { label: 'Payment', main: order.paymentMethod === 'cod' ? 'COD' : 'Online' },
    { label: 'Total', main: formatPKR(order.total), mono: true },
    { label: 'Placed', main: isoDate(order.createdAt) },
  ]
}

export default function OrdersTable({
  orders,
  onRefresh,
}: {
  orders: Order[]
  onRefresh: () => Promise<void>
}) {
  const [filter, setFilter] = useState<OrderStatus | 'all'>('all')

  const kpi = computeStats(orders)
  const counts = STATUSES.reduce<Record<string, number>>((acc, s) => {
    acc[s] = orders.filter((o) => o.status === s).length
    return acc
  }, {})

  const visible = filter === 'all' ? orders : orders.filter((o) => o.status === filter)

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
        <StatTile label="Total Orders" value={String(kpi.orders)} />
        <StatTile label="Revenue" value={formatPKR(kpi.revenue)} accent />
        <StatTile label="COD Share" value={`${kpi.codShare}%`} hint="Cash on delivery" />
        <StatTile label="Avg Order Value" value={formatPKR(kpi.avgOrderValue)} />
      </div>

      <div className="flex flex-wrap gap-2">
        <FilterChip active={filter === 'all'} onClick={() => setFilter('all')}>
          All <span className="tabular-nums">{orders.length}</span>
        </FilterChip>
        {STATUSES.map((status) => (
          <FilterChip key={status} active={filter === status} onClick={() => setFilter(status)}>
            {ORDER_STATUS_LABEL[status]} <span className="tabular-nums">{counts[status]}</span>
          </FilterChip>
        ))}
      </div>

      <div>
        <div className="hidden gap-4 border-b border-line/20 pb-3 lg:grid lg:grid-cols-[130px_1.5fr_1.5fr_120px_110px_120px_120px_140px]">
          {['Order', 'Customer', 'Items', 'Collection', 'Payment', 'Total', 'Placed', 'Status'].map((h) => (
            <span key={h} className="eyebrow">
              {h}
            </span>
          ))}
        </div>

        {visible.length === 0 ? (
          <p className="border-t border-line/15 py-16 text-center font-sans text-[11px] uppercase tracking-[0.25em] text-muted">
            No orders in this view
          </p>
        ) : (
          visible.map((order) => (
            <OrderRow key={order._id} order={order} onRefresh={onRefresh} />
          ))
        )}
      </div>
    </div>
  )
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex items-center gap-2 border px-3.5 py-2 font-sans text-[10px] uppercase tracking-[0.2em] transition-colors duration-300 ease-vxs',
        active
          ? 'border-ink bg-ink text-canvas'
          : 'border-line/20 text-muted hover:border-line/50 hover:text-ink',
      )}
    >
      {children}
    </button>
  )
}

function OrderRow({ order, onRefresh }: { order: Order; onRefresh: () => Promise<void> }) {
  const reduced = useReducedMotion()
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState<OrderStatus>(order.status)
  const [tracking, setTracking] = useState(order.trackingId ?? '')
  const [optimistic, setOptimistic] = useState<Order | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Keep the draft controls in step with authoritative refreshes.
  useEffect(() => {
    setStatus(order.status)
    setTracking(order.trackingId ?? '')
    setOptimistic(null)
  }, [order])

  const view = optimistic ?? order
  const cells = orderCells(view)

  async function applyUpdate(nextStatus: OrderStatus) {
    if (saving) return
    if (nextStatus === 'dispatched' && !tracking.trim()) {
      setError('Capture a courier tracking ID before dispatching.')
      return
    }
    setSaving(true)
    setError(null)

    const nextTracking = nextStatus === 'dispatched' ? tracking.trim() : undefined
    const optimisticOrder: Order = {
      ...view,
      status: nextStatus,
      trackingId: nextTracking ?? view.trackingId,
      timeline: [
        ...view.timeline,
        { status: nextStatus, at: new Date().toISOString(), note: 'Updated from admin' },
      ],
    }
    setOptimistic(optimisticOrder)

    try {
      const result = await updateOrderStatus(order._id, nextStatus, nextTracking)
      if (!result) throw new Error('Order could not be found.')
      await onRefresh()
      setOptimistic(null)
    } catch (err) {
      setOptimistic(null)
      setStatus(order.status)
      setTracking(order.trackingId ?? '')
      setError(err instanceof Error ? err.message : 'Update failed.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="border-t border-line/15">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="grid w-full gap-x-4 gap-y-3 py-5 text-left transition-colors duration-300 ease-vxs hover:bg-ink/[0.02] lg:grid-cols-[130px_1.5fr_1.5fr_120px_110px_120px_120px_140px] lg:items-center"
      >
        {cells.map((cell) => (
          <span key={cell.label} className="flex items-baseline justify-between gap-4 lg:block">
            <span className="eyebrow lg:hidden">{cell.label}</span>
            <span className="min-w-0">
              <span
                className={cn(
                  'block truncate text-[13px] text-ink',
                  cell.mono && 'font-sans tabular-nums tracking-[0.08em]',
                )}
              >
                {cell.main}
              </span>
              {cell.sub ? (
                <span className="mt-0.5 block truncate font-sans text-[10px] uppercase tracking-[0.16em] text-muted">
                  {cell.sub}
                </span>
              ) : null}
            </span>
          </span>
        ))}

        <span className="flex items-center justify-between gap-3 lg:justify-start">
          <span
            className={cn(
              'inline-flex border px-3 py-1 font-sans text-[10px] uppercase tracking-[0.2em]',
              statusTone(view.status),
            )}
          >
            {ORDER_STATUS_LABEL[view.status]}
          </span>
          <ChevronDown
            className={cn(
              'h-4 w-4 text-muted transition-transform duration-300 ease-vxs',
              open && 'rotate-180',
            )}
            strokeWidth={1.6}
          />
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            key="body"
            initial={reduced ? (false as const) : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="grid gap-10 pb-10 pt-2 lg:grid-cols-[1.4fr_1fr]">
              <div>
                <p className="eyebrow">Line items</p>
                <div className="mt-4 border-t border-line/15">
                  {view.items.map((item) => (
                    <div
                      key={`${item.slug}-${item.size}`}
                      className="flex items-center justify-between gap-4 border-b border-line/10 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[13px] text-ink">{item.name}</p>
                        <p className="mt-0.5 font-sans text-[10px] uppercase tracking-[0.18em] text-muted">
                          Size {item.size} · Qty {item.qty}
                        </p>
                      </div>
                      <span className="font-sans text-[13px] tabular-nums text-ink">
                        {formatPKR(item.price * item.qty)}
                      </span>
                    </div>
                  ))}
                  <div className="flex items-center justify-between py-4">
                    <span className="font-sans text-[10px] uppercase tracking-[0.25em] text-ink">
                      Total
                    </span>
                    <span className="font-display text-lg tabular-nums tracking-tight text-ink">
                      {formatPKR(view.total)}
                    </span>
                  </div>
                </div>

                <p className="eyebrow mt-8">Deliver to</p>
                <p className="mt-3 text-[13px] leading-relaxed text-ink">
                  {view.customer.fullName}
                  <br />
                  {view.customer.address}
                  <br />
                  {view.customer.city} · {view.customer.phone}
                </p>
                {view.customer.notes ? (
                  <p className="mt-3 font-sans text-[10px] uppercase tracking-[0.16em] text-muted">
                    Note — {view.customer.notes}
                  </p>
                ) : null}
              </div>

              <div>
                <p className="eyebrow">Timeline</p>
                <div className="mt-4">
                  <OrderTimeline status={view.status} timeline={view.timeline} />
                </div>

                <div className="mt-8 border-t border-line/15 pt-6">
                  <p className="eyebrow">Update status</p>
                  <div className="mt-4 flex flex-col gap-4">
                    <label className="block">
                      <span className="label">Status</span>
                      <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value as OrderStatus)}
                        className="field"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {ORDER_STATUS_LABEL[s]}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block">
                      <span className="label">Courier tracking ID</span>
                      <input
                        value={tracking}
                        onChange={(e) => setTracking(e.target.value)}
                        placeholder="TCS-…"
                        spellCheck={false}
                        className="field font-sans text-[13px] uppercase"
                      />
                      {status !== 'dispatched' ? (
                        <span className="mt-1 block font-sans text-[10px] uppercase tracking-[0.16em] text-muted/80">
                          Only applied when status is Dispatched
                        </span>
                      ) : null}
                    </label>

                    <div className="flex flex-col gap-3 sm:flex-row">
                      <button
                        type="button"
                        onClick={() => applyUpdate(status)}
                        disabled={saving}
                        className="btn-solid w-full sm:w-auto"
                      >
                        {saving ? (
                          <>
                            <LoaderCircle className="h-4 w-4 animate-spin" strokeWidth={1.6} />
                            Updating
                          </>
                        ) : status === 'dispatched' ? (
                          'Dispatch Order'
                        ) : (
                          'Update status'
                        )}
                      </button>

                      {status !== 'dispatched' ? (
                        <button
                          type="button"
                          onClick={() => applyUpdate('dispatched')}
                          disabled={saving}
                          className="btn-outline w-full sm:w-auto"
                        >
                          Dispatch Order
                        </button>
                      ) : null}
                    </div>

                    {error ? (
                      <p
                        role="alert"
                        className="flex items-start gap-3 border border-line/20 px-4 py-3 font-sans text-[10px] uppercase tracking-[0.14em] text-accent"
                      >
                        <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={1.6} />
                        <span>{error}</span>
                      </p>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

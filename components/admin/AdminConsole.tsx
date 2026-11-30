'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { motion, useReducedMotion } from 'framer-motion'
import { Database, LoaderCircle, LogOut, RefreshCw } from 'lucide-react'
import AdminLogin from './AdminLogin'
import OrdersTable from './OrdersTable'
import ProductsTable from './ProductsTable'
import AnalyticsPanel from './AnalyticsPanel'
import SiteContentPanel from './SiteContentPanel'
import {
  adminApiLive,
  adminCustomers,
  adminOrders,
  adminProducts,
  adminStats,
  clearSession,
  computeStats,
  ensureDemoOrders,
  resetAdminApiLive,
  storedSession,
  type AdminCustomer,
  type AdminSession,
  type AdminStats,
} from '@/lib/api'
import { cn, formatPKR } from '@/lib/utils'
import type { Order, Product } from '@/lib/types'

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1]

type Tab = 'orders' | 'products' | 'customers' | 'content' | 'analytics'
type Mode = 'api' | 'local'

const TABS: { key: Tab; label: string }[] = [
  { key: 'orders', label: 'Orders' },
  { key: 'products', label: 'Products' },
  { key: 'customers', label: 'Customers' },
  { key: 'content', label: 'Site Content' },
  { key: 'analytics', label: 'Analytics' },
]

/**
 * Auth gate + routing shell. `storedSession()` is only read after mount, so the
 * login screen renders before any dashboard data is requested.
 */
export default function AdminConsole() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [ready, setReady] = useState(false)
  const [session, setSession] = useState<AdminSession | null>(null)

  useEffect(() => {
    setSession(storedSession())
    setReady(true)
  }, [])

  const tabParam = searchParams.get('tab')
  const active: Tab =
    tabParam === 'products' ||
    tabParam === 'customers' ||
    tabParam === 'content' ||
    tabParam === 'analytics'
      ? tabParam
      : 'orders'

  if (!ready) return <BootScreen label="Loading console" />

  if (!session) return <AdminLogin onSuccess={setSession} />

  return (
    <Console
      session={session}
      active={active}
      onSelectTab={(tab) => router.replace(`/admin?tab=${tab}`, { scroll: false })}
      onSignOut={() => {
        clearSession()
        setSession(null)
      }}
    />
  )
}

function Console({
  session,
  active,
  onSelectTab,
  onSignOut,
}: {
  session: AdminSession
  active: Tab
  onSelectTab: (tab: Tab) => void
  onSignOut: () => void
}) {
  const reduced = useReducedMotion()

  const [orders, setOrders] = useState<Order[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [customers, setCustomers] = useState<AdminCustomer[]>([])
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [mode, setMode] = useState<Mode | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const load = useCallback(async () => {
    // Admin reads must mirror the storefront — products come from the live API,
    // never from the localStorage cache.
    resetAdminApiLive()
    const [nextOrders, nextStats, nextProducts, nextCustomers] = await Promise.all([
      adminOrders(),
      adminStats(),
      adminProducts(),
      adminCustomers(),
    ])
    setOrders(nextOrders)
    setStats(nextStats)
    setProducts(nextProducts)
    setCustomers(nextCustomers)
    setMode(adminApiLive() ? 'api' : 'local')
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  // Refetch orders and recompute stats locally so the two tabs stay in sync.
  const refreshOrders = useCallback(async () => {
    const nextOrders = await adminOrders()
    setOrders(nextOrders)
    setStats(computeStats(nextOrders))
  }, [])

  const refreshProducts = useCallback(async () => {
    setProducts(await adminProducts())
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 4200)
    return () => clearTimeout(timer)
  }, [toast])

  async function onRefresh() {
    if (busy) return
    setBusy(true)
    try {
      await load()
    } finally {
      setBusy(false)
    }
  }

  async function onReseed() {
    if (busy) return
    const wasEmpty = orders.length === 0
    setBusy(true)
    try {
      ensureDemoOrders()
      await load()
      setToast(wasEmpty ? 'Demo orders seeded.' : 'Orders already exist — reseed skipped.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="bg-canvas text-ink">
      <header className="border-b border-line/15">
        <div className="shell flex flex-wrap items-center justify-between gap-x-6 gap-y-4 pb-5 pt-28 md:pt-32">
          <div className="flex items-baseline gap-3">
            <span className="wordmark text-2xl text-ink">VXSWEAR</span>
            <span className="eyebrow">Console</span>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <ApiIndicator mode={mode} />
            <span className="hidden font-sans text-[10px] uppercase tracking-[0.18em] text-muted md:inline">
              {session.user.email}
            </span>
            <button
              type="button"
              onClick={onReseed}
              disabled={busy}
              className="flex items-center gap-2 font-sans text-[10px] uppercase tracking-[0.2em] text-muted transition-colors duration-300 ease-vxs hover:text-ink disabled:opacity-40"
            >
              <Database className="h-3.5 w-3.5" strokeWidth={1.6} />
              Reseed demo data
            </button>
            <button
              type="button"
              onClick={onRefresh}
              disabled={busy}
              className="flex items-center gap-2 font-sans text-[10px] uppercase tracking-[0.2em] text-muted transition-colors duration-300 ease-vxs hover:text-ink disabled:opacity-40"
            >
              <RefreshCw className={cn('h-3.5 w-3.5', busy && 'animate-spin')} strokeWidth={1.6} />
              Refresh
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="flex items-center gap-2 font-sans text-[10px] uppercase tracking-[0.2em] text-muted transition-colors duration-300 ease-vxs hover:text-ink"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.6} />
              Sign out
            </button>
          </div>
        </div>

        <div className="shell pb-4">
          <p className="font-sans text-[10px] uppercase tracking-[0.18em] text-muted/80">
            JWT sessions · Bearer against the Express API — falls back to local data when the API is down.
          </p>
        </div>

        {toast ? (
          <div className="shell pb-4">
            <p className="inline-flex border border-line/20 px-4 py-2 font-sans text-[10px] uppercase tracking-[0.18em] text-accent">
              {toast}
            </p>
          </div>
        ) : null}

        <nav className="shell no-bar flex items-center gap-6 overflow-x-auto border-t border-line/15 pt-6 sm:gap-8">
          {TABS.map((tab) => {
            const isActive = active === tab.key
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onSelectTab(tab.key)}
                className="relative shrink-0 pb-4"
              >
                <span
                  className={cn(
                    'whitespace-nowrap font-sans text-[11px] uppercase tracking-[0.25em] transition-colors duration-300 ease-vxs',
                    isActive ? 'text-ink' : 'text-muted hover:text-ink',
                  )}
                >
                  {tab.label}
                </span>
                {isActive ? (
                  reduced ? (
                    <span className="absolute inset-x-0 bottom-0 h-px bg-accent" />
                  ) : (
                    <motion.span
                      layoutId="admin-tab"
                      className="absolute inset-x-0 bottom-0 h-px bg-accent"
                      transition={{ duration: 0.35, ease: EASE }}
                    />
                  )
                ) : null}
              </button>
            )
          })}
        </nav>
      </header>

      <div className="shell py-10 sm:py-14">
        {loading || (active === 'analytics' && !stats) ? (
          <BootScreen label="Fetching data" />
        ) : (
          <motion.div
            key={active}
            initial={reduced ? (false as const) : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            {active === 'orders' ? (
              <OrdersTable orders={orders} onRefresh={refreshOrders} />
            ) : null}
            {active === 'products' ? (
              <ProductsTable products={products} onRefresh={refreshProducts} />
            ) : null}
            {active === 'customers' ? <CustomersTable customers={customers} /> : null}
            {active === 'content' ? <SiteContentPanel /> : null}
            {active === 'analytics' && stats ? <AnalyticsPanel stats={stats} /> : null}
          </motion.div>
        )}
      </div>
    </div>
  )
}

function formatDate(value: string | null) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' })
}

/** Registered accounts with their sign-in and order activity. */
function CustomersTable({ customers }: { customers: AdminCustomer[] }) {
  if (customers.length === 0) {
    return (
      <p className="border border-line/20 px-6 py-10 text-center font-sans text-[11px] uppercase tracking-[0.18em] text-muted">
        No registered customers yet.
      </p>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] border-collapse text-left">
        <thead>
          <tr className="border-b border-line/20 font-sans text-[10px] uppercase tracking-[0.18em] text-muted">
            <th className="py-3 pr-4 font-normal">Customer</th>
            <th className="py-3 pr-4 font-normal">Club</th>
            <th className="py-3 pr-4 font-normal">Registered</th>
            <th className="py-3 pr-4 font-normal">Last sign-in</th>
            <th className="py-3 pr-4 font-normal">Orders</th>
            <th className="py-3 font-normal">Total spent</th>
          </tr>
        </thead>
        <tbody className="font-sans text-[12px]">
          {customers.map((customer) => (
            <tr key={customer._id} className="border-b border-line/10 align-top">
              <td className="py-4 pr-4">
                <span className="block text-ink">{customer.name}</span>
                <span className="mt-1 block text-[11px] text-muted">{customer.email}</span>
                {customer.phone ? (
                  <span className="mt-0.5 block text-[11px] text-muted">{customer.phone}</span>
                ) : null}
              </td>
              <td className="py-4 pr-4">
                <span
                  className={cn(
                    'font-sans text-[10px] uppercase tracking-[0.16em]',
                    customer.isMember ? 'text-bronze' : 'text-muted',
                  )}
                >
                  {customer.isMember ? 'Member' : '—'}
                </span>
              </td>
              <td className="py-4 pr-4 text-muted">{formatDate(customer.createdAt)}</td>
              <td className="py-4 pr-4 text-muted">{formatDate(customer.lastLoginAt)}</td>
              <td className="py-4 pr-4 tabular-nums text-ink">{customer.ordersCount}</td>
              <td className="py-4 tabular-nums text-ink">{formatPKR(customer.totalSpent)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function ApiIndicator({ mode }: { mode: Mode | null }) {
  const local = mode === 'local'
  return (
    <span className="flex items-center gap-2 font-sans text-[10px] uppercase tracking-[0.18em] text-muted">
      <span
        className={cn(
          'h-1.5 w-1.5',
          mode === null ? 'bg-muted' : local ? 'bg-muted' : 'bg-accent',
        )}
      />
      {mode === null ? 'Checking' : local ? 'Local fallback' : 'MongoDB API'}
    </span>
  )
}

function BootScreen({ label }: { label: string }) {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <span className="flex items-center gap-3 font-sans text-[11px] uppercase tracking-[0.3em] text-muted">
        <LoaderCircle className="h-4 w-4 animate-spin" strokeWidth={1.6} />
        {label}
      </span>
    </div>
  )
}

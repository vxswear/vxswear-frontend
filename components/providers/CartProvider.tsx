'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { liveProducts, localCoupon } from '@/lib/api'
import { useAuth } from '@/components/providers/AuthProvider'
import type { CartLine, Coupon, Product, Size } from '@/lib/types'
import { cartCount, shippingFor } from '@/lib/utils'

/** Cart storage is namespaced per account so two users never share a bag. */
const LS_CART_PREFIX = 'vxs.cart.'
const GUEST_CART_KEY = 'vxs.cart.guest'
const LS_COUPON = 'vxs.coupon.v1'

interface CartContextValue {
  lines: CartLine[]
  count: number
  /** Subtotal at the active price (member price when member). */
  subtotal: number
  /** Subtotal if paying regular retail prices. */
  regularSubtotal: number
  /** Total saving from member pricing on the current bag. */
  memberSavings: number
  memberPricing: boolean
  shipping: number
  coupon: Coupon | null
  couponMessage: string
  drawerOpen: boolean
  openDrawer: () => void
  closeDrawer: () => void
  add: (product: Product, size: Size, qty?: number) => void
  remove: (productId: string, size: Size) => void
  setQty: (productId: string, size: Size, qty: number) => void
  applyCoupon: (code: string) => { ok: boolean; message: string }
  clearCoupon: () => void
  clear: () => void
  /** true when this product+size is already in the bag */
  has: (productId: string, size: Size) => boolean
}

const CartContext = createContext<CartContextValue | null>(null)

function read<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { isMember, user, ready } = useAuth()
  const [lines, setLines] = useState<CartLine[]>([])
  const [coupon, setCoupon] = useState<Coupon | null>(null)
  const [couponMessage, setCouponMessage] = useState('')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [hydrated, setHydrated] = useState(false)

  // The active storage key — `null` until the session is resolved so we never
  // hydrate a guest bag into a signed-in account (or vice-versa).
  const cartKey = ready ? (user ? `${LS_CART_PREFIX}${user._id}` : GUEST_CART_KEY) : null
  const activeKey = useRef<string | null>(null)

  // Load only the current account's own bag; a login/logout switch re-reads.
  useEffect(() => {
    if (!cartKey || activeKey.current === cartKey) return
    activeKey.current = cartKey
    setLines(read<CartLine[]>(cartKey, []))
    setCoupon(read<Coupon | null>(LS_COUPON, null))
    setHydrated(true)
  }, [cartKey])

  useEffect(() => {
    if (!hydrated || !activeKey.current) return
    try {
      window.localStorage.setItem(activeKey.current, JSON.stringify(lines))
    } catch {
      /* storage full or blocked — non fatal */
    }
  }, [lines, hydrated])

  useEffect(() => {
    if (!hydrated) return
    if (coupon) window.localStorage.setItem(LS_COUPON, JSON.stringify(coupon))
    else window.localStorage.removeItem(LS_COUPON)
  }, [coupon, hydrated])

  /**
   * Drops any line whose product is gone from the live catalogue. Runs on
   * hydrate and whenever the drawer opens; it is the reason a deleted piece
   * (e.g. the old ghost `new` entry) can never linger in a bag. Skipped
   * entirely when the API is unreachable, so an outage never empties a cart.
   */
  const pruneStale = useCallback(async () => {
    const live = await liveProducts()
    if (!live) return
    const ids = new Set(live.map((p) => String(p._id)))
    const slugs = new Set(live.map((p) => p.slug))
    setLines((prev) => {
      const next = prev.filter((l) => ids.has(String(l.productId)) || slugs.has(l.slug))
      return next.length === prev.length ? prev : next
    })
  }, [])

  useEffect(() => {
    if (!hydrated) return
    pruneStale()
  }, [hydrated, pruneStale])

  // Effective price per line follows the active membership.
  const unitPrice = useCallback(
    (line: CartLine) => (isMember ? line.memberPrice : line.regularPrice),
    [isMember],
  )

  const subtotal = useMemo(
    () => lines.reduce((sum, l) => sum + unitPrice(l) * l.qty, 0),
    [lines, unitPrice],
  )
  const regularSubtotal = useMemo(
    () => lines.reduce((sum, l) => sum + l.regularPrice * l.qty, 0),
    [lines],
  )

  // The coupon must stay honest when the bag changes underneath it
  useEffect(() => {
    if (!coupon) return
    if (!localCoupon(coupon.code, subtotal)) {
      setCoupon(null)
      setCouponMessage('')
    }
  }, [coupon, subtotal])

  const add = useCallback((product: Product, size: Size, qty = 1) => {
    setLines((prev) => {
      const idx = prev.findIndex((l) => l.productId === product._id && l.size === size)
      if (idx > -1) {
        const next = [...prev]
        next[idx] = { ...next[idx], qty: next[idx].qty + qty }
        return next
      }
      return [
        ...prev,
        {
          productId: product._id,
          slug: product.slug,
          name: product.name,
          price: product.regularPrice,
          regularPrice: product.regularPrice,
          memberPrice: product.memberPrice,
          size,
          qty,
          image: product.images[0],
          collectionLine: product.collectionLine,
          vibe: product.vibe,
        },
      ]
    })
    setDrawerOpen(true)
  }, [])

  const remove = useCallback((productId: string, size: Size) => {
    setLines((prev) => prev.filter((l) => !(l.productId === productId && l.size === size)))
  }, [])

  const setQty = useCallback((productId: string, size: Size, qty: number) => {
    setLines((prev) =>
      prev
        .map((l) =>
          l.productId === productId && l.size === size ? { ...l, qty: Math.max(0, qty) } : l,
        )
        .filter((l) => l.qty > 0),
    )
  }, [])

  const applyCoupon = useCallback(
    (code: string) => {
      const trimmed = code.trim().toUpperCase()
      if (!trimmed) return { ok: false, message: 'Enter a code first.' }
      const match = localCoupon(trimmed, subtotal)
      if (!match) {
        setCouponMessage('That code is not valid for this order.')
        return { ok: false, message: 'That code is not valid for this order.' }
      }
      setCoupon(match)
      const message = `${match.code} applied — ${match.label}.`
      setCouponMessage(message)
      return { ok: true, message }
    },
    [subtotal],
  )

  const clearCoupon = useCallback(() => {
    setCoupon(null)
    setCouponMessage('')
  }, [])

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      count: cartCount(lines),
      subtotal,
      regularSubtotal,
      memberSavings: Math.max(0, regularSubtotal - subtotal),
      memberPricing: isMember,
      shipping: shippingFor(subtotal),
      coupon,
      couponMessage,
      drawerOpen,
      openDrawer: () => {
        setDrawerOpen(true)
        // Re-check the bag against the live catalogue each time it opens.
        pruneStale()
      },
      closeDrawer: () => setDrawerOpen(false),
      add,
      remove,
      setQty,
      applyCoupon,
      clearCoupon,
      clear: () => {
        setLines([])
        setCoupon(null)
        setCouponMessage('')
      },
      has: (productId, size) =>
        lines.some((l) => l.productId === productId && l.size === size),
    }),
    [
      lines,
      subtotal,
      regularSubtotal,
      isMember,
      coupon,
      couponMessage,
      drawerOpen,
      add,
      remove,
      setQty,
      applyCoupon,
      clearCoupon,
      pruneStale,
    ],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>')
  return ctx
}

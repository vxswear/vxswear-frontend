import { DEFAULT_SITE_CONTENT, VXS_COUPONS, VXS_PRODUCTS } from './catalog'
import type {
  ApiOrderPayload,
  Coupon,
  Order,
  OrderStatus,
  Product,
  SiteContent,
} from './types'
import { makeOrderNumber, shippingFor, SHIPPING, CLUB_MEMBERSHIP_PRICE } from './utils'

const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1'
const TIMEOUT = 2500
/** Writes touch MongoDB, so they get a more generous ceiling than reads. */
const WRITE_TIMEOUT = 15000

const LS_ORDERS = 'vxs.orders.v1'
const LS_PRODUCTS = 'vxs.products.v1'
const LS_SITE_CONTENT = 'vxs.site-content.v1'
const LS_TOKEN = 'vxs.admin.token'

/* ------------------------------------------------------------------ *
 * Transport — every call has a hard timeout and degrades to local
 * data so the storefront is never blocked by a cold/missing API.
 * ------------------------------------------------------------------ */

async function request<T>(path: string, init?: RequestInit, timeout = TIMEOUT): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeout)
  try {
    // Send the httpOnly session cookie and, when an admin has signed in, the
    // stored bearer token too — otherwise `/admin/**` writes 401 and silently
    // fall back to localStorage instead of reaching the API.
    const session = storedSession()
    const res = await fetch(`${BASE}${path}`, {
      ...init,
      signal: controller.signal,
      cache: 'no-store',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(session?.token ? { Authorization: `Bearer ${session.token}` } : {}),
        ...(init?.headers ?? {}),
      },
    })
    const body = await res.json().catch(() => null)
    if (!res.ok) {
      throw new Error(body?.message || `API ${res.status}`)
    }
    return (body?.data ?? body) as T
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('The request timed out — the API did not respond.')
    }
    throw err
  } finally {
    clearTimeout(timer)
  }
}

/* ------------------------------------------------------------------ *
 * Local fallback store (works with zero backend / offline demo)
 * ------------------------------------------------------------------ */

function isBrowser() {
  return typeof window !== 'undefined'
}

function readLS<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function writeLS<T>(key: string, value: T) {
  if (!isBrowser()) return
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage full or blocked — non fatal */
  }
}

export function localProducts(): Product[] {
  const saved = readLS<Product[]>(LS_PRODUCTS, [])
  return saved.length ? saved : VXS_PRODUCTS
}

export function saveLocalProducts(products: Product[]) {
  writeLS(LS_PRODUCTS, products)
}

export function localOrders(): Order[] {
  return readLS<Order[]>(LS_ORDERS, [])
}

export function saveLocalOrders(orders: Order[]) {
  writeLS(LS_ORDERS, orders)
}

/* ------------------------------------------------------------------ *
 * Catalog
 * ------------------------------------------------------------------ */

export interface ProductQuery {
  collectionLine?: string
  vibe?: string
  category?: string
  size?: string
  minPrice?: number
  maxPrice?: number
  search?: string
  sort?: string
  featured?: boolean
}

export function filterProducts(source: Product[], q: ProductQuery): Product[] {
  let out = [...source]
  if (q.collectionLine && q.collectionLine !== 'all')
    out = out.filter((p) => p.collectionLine === q.collectionLine)
  if (q.vibe && q.vibe !== 'all') out = out.filter((p) => p.vibe === q.vibe)
  if (q.category && q.category !== 'all') out = out.filter((p) => p.category === q.category)
  if (q.size && q.size !== 'all') {
    out = out.filter((p) => p.sizes.some((s) => s.size === q.size && s.stock > 0))
  }
  if (typeof q.minPrice === 'number') out = out.filter((p) => p.regularPrice >= q.minPrice!)
  if (typeof q.maxPrice === 'number') out = out.filter((p) => p.regularPrice <= q.maxPrice!)
  if (q.search) {
    const term = q.search.toLowerCase()
    out = out.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.tagline.toLowerCase().includes(term) ||
        (p.tags ?? []).some((t) => t.toLowerCase().includes(term)) ||
        p.category.includes(term),
    )
  }
  if (q.featured) out = out.filter((p) => p.featured)
  switch (q.sort) {
    case 'price-asc':
      out.sort((a, b) => a.regularPrice - b.regularPrice)
      break
    case 'price-desc':
      out.sort((a, b) => b.regularPrice - a.regularPrice)
      break
    case 'rating':
      out.sort((a, b) => b.rating - a.rating)
      break
    default:
      out.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
  }
  return out
}

export async function getProducts(q: ProductQuery = {}): Promise<Product[]> {
  const params = new URLSearchParams()
  Object.entries(q).forEach(([k, v]) => {
    if (v !== undefined && v !== '' && v !== 'all') params.set(k, String(v))
  })
  try {
    const remote = await request<Product[]>(`/products?${params.toString()}`)
    if (Array.isArray(remote)) return remote
    throw new Error('bad payload')
  } catch {
    return filterProducts(localProducts(), q)
  }
}

export async function getProduct(slug: string): Promise<Product | null> {
  try {
    const remote = await request<Product>(`/products/${slug}`)
    if (remote?.slug) return remote
    throw new Error('bad payload')
  } catch {
    return localProducts().find((p) => p.slug === slug) ?? null
  }
}

/**
 * Catalogue straight from the API — `null` when the API is unreachable so
 * callers can tell "empty store" apart from "offline" and never prune a cart
 * against stale local data.
 */
export async function liveProducts(): Promise<Product[] | null> {
  try {
    const remote = await request<Product[]>('/products')
    return Array.isArray(remote) ? remote : null
  } catch {
    return null
  }
}

/* ------------------------------------------------------------------ *
 * Site content (CMS) — every non-product string on the storefront
 * ------------------------------------------------------------------ */

export function localSiteContent(): SiteContent {
  return readLS<SiteContent>(LS_SITE_CONTENT, DEFAULT_SITE_CONTENT)
}

export function saveLocalSiteContent(content: SiteContent) {
  writeLS(LS_SITE_CONTENT, content)
}

export async function getSiteContent(): Promise<SiteContent> {
  try {
    const remote = await request<Partial<SiteContent>>('/site-content')
    if (remote && typeof remote === 'object') {
      return { ...DEFAULT_SITE_CONTENT, ...remote }
    }
    throw new Error('bad payload')
  } catch {
    return localSiteContent()
  }
}

export async function saveSiteContent(content: SiteContent): Promise<SiteContent> {
  saveLocalSiteContent(content)
  try {
    const remote = await request<SiteContent>('/admin/site-content', {
      method: 'PUT',
      body: JSON.stringify(content),
    })
    if (remote && typeof remote === 'object') return { ...DEFAULT_SITE_CONTENT, ...remote }
  } catch {
    /* API unreachable — the local copy above keeps the edits visible. */
  }
  return content
}

/* ------------------------------------------------------------------ *
 * Coupons
 * ------------------------------------------------------------------ */

export function localCoupon(code: string, subtotal: number): Coupon | null {
  const match = VXS_COUPONS.find(
    (c) => c.code.toUpperCase() === code.trim().toUpperCase() && c.active,
  )
  if (!match) return null
  if (subtotal < match.minSubtotal) return null
  return match
}

export function couponDiscount(coupon: Coupon, subtotal: number) {
  if (coupon.type === 'percent') return Math.round((subtotal * coupon.value) / 100)
  return Math.min(coupon.value, subtotal)
}

export interface CouponResult {
  ok: boolean
  coupon?: Coupon
  discount: number
  message: string
}

export async function validateCoupon(code: string, subtotal: number): Promise<CouponResult> {
  try {
    const remote = await request<{ coupon: Coupon; discount: number; message: string }>(
      '/coupons/validate',
      { method: 'POST', body: JSON.stringify({ code, subtotal }) },
    )
    if (remote?.coupon) return { ok: true, ...remote }
    throw new Error('bad payload')
  } catch {
    const coupon = localCoupon(code, subtotal)
    if (!coupon) {
      const known = VXS_COUPONS.find((c) => c.code.toUpperCase() === code.trim().toUpperCase())
      return {
        ok: false,
        discount: 0,
        message: known
          ? `Add Rs. ${(known.minSubtotal - subtotal).toLocaleString('en-PK')} more to use ${known.code}`
          : 'That code is not valid.',
      }
    }
    return {
      ok: true,
      coupon,
      discount: couponDiscount(coupon, subtotal),
      message: `${coupon.code} applied — ${coupon.label}.`,
    }
  }
}

/* ------------------------------------------------------------------ *
 * Customer auth (register / session) — degrades to a local session
 * when the API is unreachable so the flows can still be demonstrated.
 * ------------------------------------------------------------------ */

const LS_USER = 'vxs.user.v1'

export interface SessionUser {
  _id: string
  name: string
  email: string
  role: 'admin' | 'customer'
  isMember: boolean
  phone?: string
}

export async function register(
  name: string,
  email: string,
  phone: string,
  password: string,
): Promise<SessionUser> {
  try {
    const remote = await request<SessionUser>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, phone, password }),
    })
    if (remote?.email) {
      writeLS(LS_USER, remote)
      return remote
    }
    throw new Error('bad payload')
  } catch {
    // Local fallback — never store the password.
    const user: SessionUser = {
      _id: `local-${Date.now()}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role: 'customer',
      isMember: false,
      phone,
    }
    writeLS(LS_USER, user)
    return user
  }
}

export async function login(email: string, password: string): Promise<SessionUser> {
  try {
    const remote = await request<SessionUser>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    if (remote?.email) {
      writeLS(LS_USER, remote)
      return remote
    }
    throw new Error('bad payload')
  } catch {
    throw new Error('Invalid email or password.')
  }
}

export async function me(): Promise<SessionUser | null> {
  try {
    const remote = await request<SessionUser>('/auth/me')
    if (remote?.email) {
      writeLS(LS_USER, remote)
      return remote
    }
    throw new Error('bad payload')
  } catch {
    return readLS<SessionUser | null>(LS_USER, null)
  }
}

export async function logout() {
  try {
    await request('/auth/logout', { method: 'POST' })
  } catch {
    /* ignore */
  }
  if (isBrowser()) window.localStorage.removeItem(LS_USER)
}

export function storedUser(): SessionUser | null {
  return readLS<SessionUser | null>(LS_USER, null)
}

/**
 * Activate Club membership on the current session. In the real flow this
 * happens automatically when an order with `addMembershipToOrder` is placed;
 * this helper covers the standalone /membership join button.
 */
export async function activateMembership(): Promise<SessionUser | null> {
  const user = storedUser()
  if (!user) return null
  const updated = { ...user, isMember: true }
  writeLS(LS_USER, updated)
  return updated
}

/* ------------------------------------------------------------------ *
 * Totals (shared by cart drawer, checkout and admin)
 * ------------------------------------------------------------------ */

export interface Totals {
  subtotal: number
  shipping: number
  discount: number
  membershipFee: number
  codFee: number
  prepaidDiscount: number
  total: number
  usedMemberPricing: boolean
}

export function computeTotals(opts: {
  subtotal: number
  coupon?: Coupon | null
  paymentMethod?: 'cod' | 'online'
  isMember?: boolean
  addMembershipToOrder?: boolean
}): Totals {
  const { subtotal, coupon, paymentMethod = 'cod', isMember = false, addMembershipToOrder = false } = opts
  const shipping = shippingFor(subtotal)
  const discount = coupon ? couponDiscount(coupon, subtotal) : 0
  const prepaidDiscount =
    paymentMethod === 'online' && subtotal > 0 ? SHIPPING.onlinePrepaidDiscount : 0
  const membershipFee = addMembershipToOrder && !isMember ? CLUB_MEMBERSHIP_PRICE : 0
  const total = Math.max(0, subtotal + shipping + membershipFee - discount - prepaidDiscount)
  return {
    subtotal,
    shipping,
    discount,
    membershipFee,
    codFee: 0,
    prepaidDiscount,
    total,
    usedMemberPricing: isMember || addMembershipToOrder,
  }
}

/* ------------------------------------------------------------------ *
 * Orders
 * ------------------------------------------------------------------ */

export async function createOrder(payload: ApiOrderPayload): Promise<Order> {
  try {
    const remote = await request<Order>('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
    if (remote?.orderNumber) {
      const local = localOrders()
      saveLocalOrders([remote, ...local])
      return remote
    }
    throw new Error('bad payload')
  } catch {
    return buildLocalOrder(payload)
  }
}

export function buildLocalOrder(payload: ApiOrderPayload): Order {
  // Resolve each line's price against the catalogue at member-or-regular rate.
  const isMember = Boolean(payload.addMembershipToOrder)
  const items = payload.items.map((item) => {
    const product = localProducts().find((p) => p.slug === item.slug)
    const unitPrice = product ? (isMember ? product.memberPrice : product.regularPrice) : item.price
    return {
      ...item,
      price: unitPrice,
      regularPrice: product?.regularPrice ?? item.regularPrice ?? unitPrice,
      memberPrice: product?.memberPrice ?? item.memberPrice ?? unitPrice,
    }
  })
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0)
  const coupon = payload.couponCode ? localCoupon(payload.couponCode, subtotal) : null
  const totals = computeTotals({
    subtotal,
    coupon,
    paymentMethod: payload.paymentMethod,
    isMember,
    addMembershipToOrder: payload.addMembershipToOrder,
  })
  const collectionMix = items.reduce<Record<string, number>>((acc, item) => {
    const product = localProducts().find((p) => p.slug === item.slug)
    const line = product?.collectionLine ?? 'contemporary'
    acc[line] = (acc[line] ?? 0) + item.qty
    return acc
  }, {})
  const now = new Date().toISOString()
  const order: Order = {
    _id: `local-${now}-${Math.random().toString(36).slice(2, 7)}`,
    orderNumber: makeOrderNumber(),
    customer: payload.customer,
    items,
    collectionMix,
    vibeMix: collectionMix,
    paymentMethod: payload.paymentMethod,
    couponCode: coupon?.code,
    subtotal: totals.subtotal,
    membershipFee: totals.membershipFee,
    shipping: totals.shipping,
    discount: totals.discount + totals.prepaidDiscount,
    onlineDiscount: totals.prepaidDiscount,
    total: totals.total,
    usedMemberPricing: totals.usedMemberPricing,
    status: 'pending',
    timeline: [{ status: 'pending', at: now, note: 'Order placed' }],
    createdAt: now,
  }
  saveLocalOrders([order, ...localOrders()])
  return order
}

export async function trackOrder(orderNumber: string, phone: string): Promise<Order | null> {
  try {
    const remote = await request<Order>(
      `/orders/track?orderNumber=${encodeURIComponent(orderNumber)}&phone=${encodeURIComponent(phone)}`,
    )
    if (remote?.orderNumber) return remote
    throw new Error('not found')
  } catch {
    const digits = phone.replace(/\D/g, '').slice(-10)
    return (
      localOrders().find(
        (o) =>
          o.orderNumber.toLowerCase() === orderNumber.trim().toLowerCase() &&
          o.customer.phone.replace(/\D/g, '').endsWith(digits),
      ) ?? null
    )
  }
}

/* ------------------------------------------------------------------ *
 * Admin
 * ------------------------------------------------------------------ */

export interface AdminSession {
  token: string
  user: { name: string; email: string; role: string }
}

export async function adminLogin(email: string, password: string): Promise<AdminSession> {
  const remote = await request<AdminSession>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  if (!remote?.token) throw new Error('Invalid email or password.')
  writeLS(LS_TOKEN, remote)
  return remote
}

export function storedSession(): AdminSession | null {
  return readLS<AdminSession | null>(LS_TOKEN, null)
}

export function clearSession() {
  if (isBrowser()) window.localStorage.removeItem(LS_TOKEN)
}

/**
 * Live-vs-fallback signal for the admin console. A read flips this to `true`
 * only when it actually reached the Express API — an empty collection is not
 * a fallback, so a fresh store no longer reads as "Local fallback".
 */
let adminLive = false

/** True when an admin read has hit the live API since the last reset. */
export function adminApiLive(): boolean {
  return adminLive
}

/** Clears the signal so a fresh load() can re-detect API health. */
export function resetAdminApiLive() {
  adminLive = false
}

export async function adminOrders(): Promise<Order[]> {
  try {
    const remote = await request<Order[]>('/admin/orders')
    if (Array.isArray(remote)) {
      adminLive = true
      return remote
    }
    throw new Error('bad payload')
  } catch {
    return localOrders()
  }
}

/** Live catalogue — the admin table must mirror what the storefront sees. */
export async function adminProducts(): Promise<Product[]> {
  try {
    const remote = await request<Product[]>('/admin/products')
    if (Array.isArray(remote)) {
      adminLive = true
      return remote
    }
    throw new Error('bad payload')
  } catch {
    return localProducts()
  }
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
  trackingId?: string,
): Promise<Order | null> {
  try {
    const remote = await request<Order>(`/admin/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, trackingId }),
    })
    if (remote?._id) return remote
    throw new Error('bad payload')
  } catch {
    const orders = localOrders()
    const idx = orders.findIndex((o) => o._id === id)
    if (idx === -1) return null
    const updated: Order = {
      ...orders[idx],
      status,
      trackingId: trackingId || orders[idx].trackingId,
      timeline: [
        ...orders[idx].timeline,
        { status, at: new Date().toISOString(), note: 'Updated from admin' },
      ],
    }
    orders[idx] = updated
    saveLocalOrders(orders)
    return updated
  }
}

/**
 * Persist a product. Unlike reads, a failed write is NEVER swallowed into
 * localStorage: the exact API error is rethrown so the admin modal can show it
 * and stay open, instead of pretending the save succeeded.
 */
export async function saveProduct(product: Product): Promise<Product> {
  const isNew = product._id.startsWith('new-')
  const remote = await request<Product>(
    isNew ? '/admin/products' : `/admin/products/${product._id}`,
    {
      method: isNew ? 'POST' : 'PUT',
      body: JSON.stringify(product),
    },
    WRITE_TIMEOUT,
  )
  if (remote?._id) return remote
  throw new Error('The server did not confirm the saved product.')
}

export async function deleteProduct(id: string): Promise<void> {
  try {
    await request(`/admin/products/${id}`, { method: 'DELETE' })
  } catch {
    saveLocalProducts(localProducts().filter((p) => p._id !== id))
  }
}

/** Longest edge an uploaded product image is allowed to keep. */
const MAX_IMAGE_DIMENSION = 1600
/** Re-encode quality for the WebP/JPEG canvas pass. */
const COMPRESS_QUALITY = 0.82

function canvasToBlob(canvas: HTMLCanvasElement, type: string): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, COMPRESS_QUALITY))
}

/**
 * Shrinks oversized uploads in the browser before they ever leave it: anything
 * wider or taller than 1600px is re-encoded to WebP (JPEG fallback) at ~0.82
 * quality, keeping each request far below Vercel's 4.5 MB serverless limit and
 * MongoDB Atlas storage light. Smaller images are passed through untouched.
 */
async function compressImage(file: File): Promise<File> {
  if (typeof document === 'undefined') return file
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return file

  const objectUrl = URL.createObjectURL(file)
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error('decode failed'))
      el.src = objectUrl
    })

    const { naturalWidth: width, naturalHeight: height } = image
    if (Math.max(width, height) <= MAX_IMAGE_DIMENSION) return file

    const scale = MAX_IMAGE_DIMENSION / Math.max(width, height)
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)
    const ctx = canvas.getContext('2d')
    if (!ctx) return file
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height)

    let encoded = await canvasToBlob(canvas, 'image/webp')
    // Browsers without WebP export return PNG — fall back to JPEG instead.
    if (!encoded || encoded.type !== 'image/webp') {
      encoded = (await canvasToBlob(canvas, 'image/jpeg')) ?? encoded
    }
    if (!encoded) return file

    const extension =
      encoded.type === 'image/jpeg' ? 'jpg' : encoded.type === 'image/png' ? 'png' : 'webp'
    const baseName = file.name.replace(/\.[^.]+$/, '') || 'image'
    return new File([encoded], `${baseName}.${extension}`, { type: encoded.type })
  } catch {
    return file
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

/**
 * Upload product images from the admin modal. Files are sent one-by-one
 * (compressed first) so a multi-image pick can never exceed the serverless
 * body limit. Sends the session cookie (`credentials: 'include'`) plus the
 * bearer token when present, then returns the public URLs from `/admin/upload`.
 */
export async function uploadImages(files: File[]): Promise<string[]> {
  const session = storedSession()
  const urls: string[] = []

  for (const file of files) {
    const prepared = await compressImage(file)
    const body = new FormData()
    body.append('images', prepared)

    const res = await fetch(`${BASE}/admin/upload`, {
      method: 'POST',
      body,
      credentials: 'include',
      headers: session?.token ? { Authorization: `Bearer ${session.token}` } : undefined,
    })
    const json = await res.json().catch(() => null)
    if (!res.ok) throw new Error(json?.message || `Upload failed (${res.status})`)
    urls.push(...((json?.data?.urls ?? json?.urls ?? []) as string[]))
  }

  return urls
}

export interface AdminStats {
  revenue: number
  orders: number
  codOrders: number
  onlineOrders: number
  codShare: number
  avgOrderValue: number
  unitsSold: number
  clubMembers: number
  statusBreakdown: Record<string, number>
  collectionBreakdown: Record<string, number>
  topProducts: { name: string; units: number; revenue: number }[]
  daily: { date: string; revenue: number; orders: number }[]
}

export function computeStats(orders: Order[], clubMembers = 0): AdminStats {
  const valid = orders.filter((o) => o.status !== 'returned')
  const revenue = valid.reduce((s, o) => s + o.total, 0)
  const codOrders = orders.filter((o) => o.paymentMethod === 'cod').length
  const onlineOrders = orders.filter((o) => o.paymentMethod === 'online').length
  const unitsSold = valid.reduce((s, o) => s + o.items.reduce((n, i) => n + i.qty, 0), 0)

  const statusBreakdown: Record<string, number> = {}
  const collectionBreakdown: Record<string, number> = {}
  const productMap = new Map<string, { name: string; units: number; revenue: number }>()
  const dayMap = new Map<string, { revenue: number; orders: number }>()

  valid.forEach((o) => {
    statusBreakdown[o.status] = (statusBreakdown[o.status] ?? 0) + 1
    const mix = o.collectionMix ?? o.vibeMix ?? {}
    Object.entries(mix).forEach(([line, qty]) => {
      collectionBreakdown[line] = (collectionBreakdown[line] ?? 0) + qty
    })
    o.items.forEach((item) => {
      const entry = productMap.get(item.slug) ?? { name: item.name, units: 0, revenue: 0 }
      entry.units += item.qty
      entry.revenue += item.qty * item.price
      productMap.set(item.slug, entry)
    })
    const day = new Date(o.createdAt).toISOString().slice(0, 10)
    const dayEntry = dayMap.get(day) ?? { revenue: 0, orders: 0 }
    dayEntry.revenue += o.total
    dayEntry.orders += 1
    dayMap.set(day, dayEntry)
  })

  return {
    revenue,
    orders: orders.length,
    codOrders,
    onlineOrders,
    codShare: orders.length ? Math.round((codOrders / orders.length) * 100) : 0,
    avgOrderValue: valid.length ? Math.round(revenue / valid.length) : 0,
    unitsSold,
    clubMembers,
    statusBreakdown,
    collectionBreakdown,
    topProducts: [...productMap.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5),
    daily: [...dayMap.entries()]
      .map(([date, v]) => ({ date, ...v }))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-14),
  }
}

export async function adminStats(): Promise<AdminStats> {
  try {
    const remote = await request<AdminStats>('/admin/stats')
    if (remote?.revenue !== undefined) {
      adminLive = true
      return remote
    }
    throw new Error('bad payload')
  } catch {
    return computeStats(localOrders())
  }
}

/** A registered storefront account, with its order activity, for /admin. */
export interface AdminCustomer {
  _id: string
  name: string
  email: string
  phone?: string
  isMember: boolean
  createdAt: string | null
  lastLoginAt: string | null
  ordersCount: number
  totalSpent: number
  recentOrders: {
    orderNumber: string
    status: OrderStatus
    total: number
    items: number
    createdAt: string
  }[]
}

export async function adminCustomers(): Promise<AdminCustomer[]> {
  try {
    const remote = await request<AdminCustomer[]>('/admin/customers')
    if (Array.isArray(remote)) {
      adminLive = true
      return remote
    }
    throw new Error('bad payload')
  } catch {
    return []
  }
}

/**
 * Demo orders used the first time an empty install opens /track-order or /admin,
 * so the flows can be evaluated without a live database.
 */
export function demoOrders(): Order[] {
  const base = localProducts()
  if (!base.length) return []
  const pick = (slug: string) => base.find((p) => p.slug === slug)!
  const mk = (
    i: number,
    slug: string,
    size: 'S' | 'M' | 'L' | 'XL',
    qty: number,
    status: OrderStatus,
    paymentMethod: 'cod' | 'online',
    hoursAgo: number,
    trackingId?: string,
  ): Order => {
    const product = pick(slug)
    const linePrice = product.regularPrice
    const subtotal = linePrice * qty
    const coupon = i === 1 ? VXS_COUPONS[0] : null
    const totals = computeTotals({ subtotal, coupon, paymentMethod })
    const at = new Date(Date.now() - hoursAgo * 3600_000).toISOString()
    return {
      _id: `demo-${i}`,
      orderNumber: `VXS-${48210 + i}`,
      customer: {
        fullName: ['Ayesha Khan', 'Bilal Ahmed', 'Zainab Raza', 'Hamza Sheikh'][i % 4],
        phone: `0300-1234${String(560 + i).slice(-3)}`,
        city: ['Karachi', 'Lahore', 'Islamabad', 'Multan'][i % 4],
        address: 'House 12-B, Street 4, Block C, DHA Phase 5',
      },
      items: [
        {
          productId: product._id,
          slug: product.slug,
          name: product.name,
          size,
          qty,
          price: linePrice,
          regularPrice: product.regularPrice,
          memberPrice: product.memberPrice,
          image: product.images[0],
        },
      ],
      collectionMix: { [product.collectionLine]: qty },
      vibeMix: { [product.vibe]: qty },
      paymentMethod,
      couponCode: coupon?.code,
      subtotal,
      membershipFee: 0,
      shipping: totals.shipping,
      discount: totals.discount + totals.prepaidDiscount,
      onlineDiscount: totals.prepaidDiscount,
      total: totals.total,
      usedMemberPricing: false,
      status,
      trackingId,
      timeline: [{ status, at, note: 'Order placed' }],
      createdAt: at,
    }
  }

  return [
    mk(1, 'heirloom-heavyweight-tee', 'M', 2, 'delivered', 'online', 96),
    mk(2, 'off-grid-puff-print-hoodie', 'L', 1, 'dispatched', 'cod', 52, 'TCS-8842193'),
    mk(3, 'riviera-linen-shirt', 'M', 1, 'confirmed', 'cod', 21),
    mk(4, 'storm-baggy-cargo', 'L', 1, 'pending', 'online', 3),
  ]
}

export function ensureDemoOrders() {
  if (!isBrowser()) return
  if (localOrders().length === 0) saveLocalOrders(demoOrders())
}

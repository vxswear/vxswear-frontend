import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { OrderStatus, Product, Size } from './types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPKR(value: number) {
  return `Rs. ${Math.round(value).toLocaleString('en-PK')}`
}

/** VXSWEAR Club lifetime membership — flat Rs. 300. */
export const CLUB_MEMBERSHIP_PRICE = 300

export const VIBE_LABEL: Record<string, string> = {
  'old-money': 'Heritage',
  'gen-z': 'Contemporary',
}

export const COLLECTION_LABEL: Record<string, string> = {
  heritage: 'Heritage',
  contemporary: 'Contemporary',
}

/** `winter-drop` → `Winter Drop` — readable label for any custom taxon. */
export function titleFromValue(value: string) {
  return String(value || '')
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

/** Label for a collection line, falling back for admin-created lines. */
export function collectionLabel(value: string) {
  return COLLECTION_LABEL[value] ?? titleFromValue(value)
}

/**
 * Price charged for a product depending on membership.
 * `isMember` includes the checkout membership add-on (same privilege).
 */
export function priceFor(product: Product, isMember: boolean) {
  return isMember ? product.memberPrice : product.regularPrice
}

export const CATEGORY_LABEL: Record<string, string> = {
  shirts: 'Shirts',
  polos: 'Knit Polos',
  trousers: 'Trousers',
  tees: 'Tees',
  hoodies: 'Hoodies',
  cargos: 'Cargos',
}

/** Label for a category, falling back for admin-created categories. */
export function categoryLabel(value: string) {
  return CATEGORY_LABEL[value] ?? titleFromValue(value)
}

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  dispatched: 'Dispatched',
  delivered: 'Delivered',
  returned: 'Returned',
}

export const PAKISTAN_CITIES = [
  'Karachi',
  'Lahore',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Multan',
  'Peshawar',
  'Quetta',
  'Sialkot',
  'Gujranwala',
  'Hyderabad',
  'Abbottabad',
]

export const SHIPPING = {
  freeAbove: 5000,
  flat: 250,
  onlinePrepaidDiscount: 150,
}

/** Sizes offered by each category — keeps the catalog honest. */
export const CATEGORY_SIZES: Record<string, Size[]> = {
  shirts: ['S', 'M', 'L', 'XL'],
  polos: ['S', 'M', 'L', 'XL'],
  trousers: ['S', 'M', 'L', 'XL'],
  tees: ['S', 'M', 'L', 'XL'],
  hoodies: ['S', 'M', 'L', 'XL'],
  cargos: ['S', 'M', 'L', 'XL'],
}

export function totalStock(product: Product) {
  return product.sizes.reduce((sum, s) => sum + s.stock, 0)
}

export function isSoldOut(product: Product) {
  return totalStock(product) === 0
}

export function cartSubtotal(items: { price: number; qty: number }[]) {
  return items.reduce((sum, i) => sum + i.price * i.qty, 0)
}

export function shippingFor(subtotal: number) {
  if (subtotal <= 0) return 0
  return subtotal >= SHIPPING.freeAbove ? 0 : SHIPPING.flat
}

export function cartCount(items: { qty: number }[]) {
  return items.reduce((sum, i) => sum + i.qty, 0)
}

/** Stable short id for locally generated (offline fallback) orders. */
export function makeOrderNumber(seed = Date.now()) {
  const rand = Math.floor(Math.random() * 9000 + 1000)
  return `VXS-${String(seed).slice(-5)}${rand}`
}

export function normalizePhone(input: string) {
  return input.replace(/[^\d+]/g, '')
}

export function isValidPakistaniPhone(input: string) {
  const digits = input.replace(/[^\d]/g, '')
  // 03XXXXXXXXX (11 digits) or +923XXXXXXXXX (12 with country code)
  if (digits.startsWith('92') && digits.length === 12) return /^923\d{9}$/.test(digits)
  return /^03\d{9}$/.test(digits)
}

export function formatPhone(input: string) {
  const digits = input.replace(/[^\d]/g, '').slice(0, 11)
  if (digits.length <= 4) return digits
  return `${digits.slice(0, 4)}-${digits.slice(4)}`
}

export function slugFromName(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export function isoDate(value: string | Date) {
  return new Date(value).toLocaleDateString('en-PK', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

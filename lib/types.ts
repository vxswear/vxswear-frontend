/** Admin-editable — any custom line is valid; options live in SiteContent. */
export type CollectionLine = string

/** Legacy alias kept for backward compatibility. */
export type Vibe = 'old-money' | 'gen-z'

export type Size = 'S' | 'M' | 'L' | 'XL'

/** Admin-editable — any custom category is valid; options live in SiteContent. */
export type Category = string

export interface SizeStock {
  size: Size
  stock: number
}

export interface Product {
  _id: string
  slug: string
  name: string
  tagline: string
  description: string
  collectionLine: CollectionLine
  vibe: Vibe
  category: Category
  /** Standard retail price. */
  regularPrice: number
  /** Exclusive VXSWEAR Club price. */
  memberPrice: number
  /** Backward-compatible alias = regularPrice. */
  price: number
  compareAtPrice?: number
  currency: 'PKR'
  images: string[]
  lifestyleImage: string
  fit: string
  fitType?: string
  /** Buyer-trust sizing note, e.g. `Model is 5'11" wearing Size L`. */
  modelInfo?: string
  fabric: string
  fabricGsm: number
  colorName: string
  colorHex: string
  sizes: SizeStock[]
  badges: string[]
  /** Search/facet tags — also feeds SEO keywords. */
  tags?: string[]
  /** Explicit SEO keywords for <meta name="keywords"> and JSON-LD. */
  seoKeywords?: string[]
  featured: boolean
  rating: number
  reviewsCount: number
  createdAt: string
}

/**
 * Every editable, non-product string on the storefront. Mirrors
 * `DEFAULT_SITE_CONTENT` on the server; `/admin` → Site Content overrides it.
 */
export interface SiteContent {
  header: {
    announcement: string
    wordmark: string
    subtitle: string
  }
  hero: {
    eyebrow: string
    headline: string
    subtitle: string
    ctaLabel: string
    ctaHref: string
    image: string
  }
  philosophy: {
    eyebrow: string
    heading: string
    body: string
  }
  collections: {
    heritage: { title: string; description: string; image: string }
    contemporary: { title: string; description: string; image: string }
  }
  lookbook: {
    eyebrow: string
    heading: string
    subtext: string
    image: string
  }
  club: {
    eyebrow: string
    heading: string
    description: string
    ctaLabel: string
  }
  footer: {
    bio: string
    newsletterHeading: string
    newsletterText: string
    email: string
    whatsapp: string
    /** Editable operations/address line shown in the footer. */
    location: string
    copyright: string
  }
  /** Admin-editable taxonomy — labels for the product dropdowns / shop filters. */
  collectionLines: string[]
  categories: string[]
}

export interface CartLine {
  productId: string
  slug: string
  name: string
  price: number
  regularPrice: number
  memberPrice: number
  size: Size
  qty: number
  image: string
  collectionLine: CollectionLine
  vibe: Vibe
}

export interface Coupon {
  code: string
  type: 'percent' | 'flat'
  value: number
  minSubtotal: number
  label: string
  active: boolean
}

export interface Customer {
  fullName: string
  phone: string
  city: string
  address: string
  notes?: string
}

export type PaymentMethod = 'cod' | 'online'

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'dispatched'
  | 'delivered'
  | 'returned'

export interface OrderItem {
  productId: string
  slug: string
  name: string
  size: Size
  qty: number
  price: number
  regularPrice: number
  memberPrice: number
  image: string
}

export interface Order {
  _id: string
  orderNumber: string
  customer: Customer
  items: OrderItem[]
  collectionMix?: Record<string, number>
  vibeMix: Record<string, number>
  paymentMethod: PaymentMethod
  couponCode?: string
  subtotal: number
  membershipFee?: number
  shipping: number
  discount: number
  onlineDiscount?: number
  total: number
  usedMemberPricing?: boolean
  status: OrderStatus
  trackingId?: string
  timeline: { status: OrderStatus; at: string; note?: string }[]
  createdAt: string
}

export interface ApiOrderPayload {
  customer: Customer
  items: OrderItem[]
  paymentMethod: PaymentMethod
  couponCode?: string
  addMembershipToOrder?: boolean
}

export interface User {
  _id: string
  name: string
  email: string
  role: 'admin' | 'customer'
  isMember: boolean
  phone?: string
  address?: Customer
}

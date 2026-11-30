import type { Coupon, Product, SiteContent } from './types'

/**
 * Canonical VXSWEAR catalog. This is the single source of truth shared by:
 *  - the storefront offline fallback (site runs with zero backend),
 *  - `server/src/seed.js`, which imports the same values.
 */
export const CATALOG_UPDATED = '2026-11-22'

/**
 * Seeded products are intentionally empty — the store starts with 0 products
 * and the catalogue is uploaded from /admin.
 */
export const VXS_PRODUCTS: Product[] = []

export const VXS_COUPONS: Coupon[] = [
  {
    code: 'VXS10',
    type: 'percent',
    value: 10,
    minSubtotal: 0,
    label: '10% off your first order',
    active: true,
  },
  {
    code: 'WELCOME500',
    type: 'flat',
    value: 500,
    minSubtotal: 6000,
    label: 'Rs. 500 off orders above Rs. 6,000',
    active: true,
  },
  {
    code: 'FREESHIP',
    type: 'flat',
    value: 250,
    minSubtotal: 0,
    label: 'Free delivery on any order',
    active: true,
  },
]

export const LOOKBOOK = {
  heritage: {
    eyebrow: 'The Heritage Line',
    title: 'Tailoring,\nSlowed Down',
    body:
      'Cut on the shoulder, finished by hand, and built for a city that runs at 38 degrees. Our Heritage line keeps the discipline of a tailored wardrobe and removes the ceremony: linen that breathes, knitwear that holds shape, trousers that actually drape.',
    stats: [
      { k: 'Fabric', v: 'European Flax' },
      { k: 'Weight', v: '150–260 GSM' },
      { k: 'Finishing', v: 'Hand-set' },
    ],
  },
  contemporary: {
    eyebrow: 'The Contemporary Line',
    title: 'Streetwear,\nHeavyweight',
    body:
      'Everything starts at 240 GSM and goes up. Boxy shoulders, garment washes, puff prints that you can feel through a jacket. Made for people who photograph well in motion and refuse a fit that fades after one season.',
    stats: [
      { k: 'Fabric', v: 'Loopback Fleece' },
      { k: 'Weight', v: '240–400 GSM' },
      { k: 'Finishing', v: 'Garment Wash' },
    ],
  },
} as const

export const MARQUEE_ITEMS = [
  'VXSWEAR',
  'COMPLIMENTARY DELIVERY ABOVE RS. 5,000',
  'CASH ON DELIVERY NATIONWIDE',
  'THE VXSWEAR CLUB — RS. 300 LIFETIME',
  'SHIPS ACROSS PAKISTAN',
]

/**
 * Storefront copy fallback. Identical to the server's `DEFAULT_SITE_CONTENT`,
 * so the site renders its designed wording even when the API is unreachable.
 */
export const DEFAULT_SITE_CONTENT: SiteContent = {
  header: {
    announcement: '',
    wordmark: 'VXSWEAR',
    subtitle: '',
  },
  hero: {
    eyebrow: 'VXSWEAR — Quiet Luxury, Est. Karachi',
    headline: 'Timeless Form,\nModern Craft.',
    subtitle:
      'Two curated lines, one house — Heritage tailoring and Contemporary streetwear, bound by fabric weight and honest finishing.',
    ctaLabel: 'Explore the Collection',
    ctaHref: '/shop',
    image: '',
  },
  philosophy: {
    eyebrow: 'The House',
    heading: 'We make fewer things, better.',
    body: 'VXSWEAR began with a simple refusal: that a wardrobe built for a 38° afternoon in Karachi should not have to choose between comfort and considered design. Every piece starts with the cloth — European flax, fine-gauge merino, loopback fleece — and is weighed before it is sketched.\n\nWe cut on the shoulder, finish by hand and keep the palette quiet. No logo shouting across the room, no trend that expires in a season. Just two lines, Heritage and Contemporary, held to the same standard and built to be worn for years.',
  },
  collections: {
    heritage: {
      title: 'Tailoring,\nSlowed Down',
      description:
        'Cut on the shoulder, finished by hand, and built for a city that runs at 38 degrees. Our Heritage line keeps the discipline of a tailored wardrobe and removes the ceremony: linen that breathes, knitwear that holds shape, trousers that actually drape.',
      image: '',
    },
    contemporary: {
      title: 'Streetwear,\nHeavyweight',
      description:
        'Everything starts at 240 GSM and goes up. Boxy shoulders, garment washes, puff prints that you can feel through a jacket. Made for people who photograph well in motion and refuse a fit that fades after one season.',
      image: '',
    },
  },
  lookbook: {
    eyebrow: 'The Lines — 2026',
    heading: 'Two wardrobes.\nOne label.',
    subtext: '',
    image: '',
  },
  club: {
    eyebrow: 'The VXSWEAR Club',
    heading: 'Membership, for life.',
    description:
      'A single payment of Rs. 300 unlocks member pricing on everything we make, for life. No renewal, no tiers, no fine print.',
    ctaLabel: 'Join the Club',
  },
  footer: {
    bio: 'VXSWEAR is a Pakistani luxury-streetwear house working in two lines — Heritage tailoring and Contemporary streetwear — cut from European flax, fine-gauge merino and heavyweight loopback fleece.',
    newsletterHeading: 'The collection, first.',
    newsletterText:
      'New arrivals, restock notices and private Club access. One letter per release — nothing else.',
    email: 'vxswear@gmail.com',
    whatsapp: '+92 308 2768726',
    // Online-only brand — this operations/address line stays editable in /admin.
    location: 'Online-Only Store — House No L39, Sector No 42, Korangi No 3, Karachi (Nationwide Delivery)',
    copyright: '© 2026 VXSWEAR. All rights reserved.',
  },
  // Admin-editable taxonomy — product dropdowns and shop filters read these.
  collectionLines: ['Heritage', 'Contemporary'],
  categories: ['Shirts', 'Polos', 'Trousers', 'Tees', 'Hoodies', 'Cargos'],
}

export function findProductBySlug(slug: string) {
  return VXS_PRODUCTS.find((p) => p.slug === slug)
}

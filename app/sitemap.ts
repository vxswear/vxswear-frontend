import type { MetadataRoute } from 'next'

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://vxswear.com').replace(/\/+$/, '')
const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1'

// Always reflect the live catalogue — no cross-build fetch cache.
export const dynamic = 'force-dynamic'

type Freq = 'daily' | 'weekly' | 'monthly' | 'yearly'

const STATIC_ROUTES: { path: string; priority: number; changeFrequency: Freq }[] = [
  { path: '/', priority: 1, changeFrequency: 'daily' },
  { path: '/shop', priority: 0.9, changeFrequency: 'daily' },
  { path: '/membership', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/track-order', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/shipping-policy', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/return-policy', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/privacy-policy', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/terms', priority: 0.3, changeFrequency: 'yearly' },
]

/** Live product slugs from the API — empty (never throws) when unreachable. */
async function liveProductSlugs(): Promise<string[]> {
  try {
    const res = await fetch(`${API_BASE}/products`, { cache: 'no-store' })
    if (!res.ok) return []
    const body = await res.json().catch(() => null)
    const list = body?.data ?? body
    if (!Array.isArray(list)) return []
    return list.map((p: { slug?: string }) => String(p?.slug || '')).filter(Boolean)
  } catch {
    return []
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()
  const slugs = await liveProductSlugs()

  return [
    ...STATIC_ROUTES.map((route) => ({
      url: `${SITE_URL}${route.path}`,
      lastModified: now,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...slugs.map((slug) => ({
      url: `${SITE_URL}/product/${slug}`,
      lastModified: now,
      changeFrequency: 'weekly' as Freq,
      priority: 0.8,
    })),
  ]
}

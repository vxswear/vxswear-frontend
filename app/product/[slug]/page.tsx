import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ProductDetail from '@/components/product/ProductDetail'
import { getProduct, getProducts } from '@/lib/api'
import { formatPKR } from '@/lib/utils'
import type { Product } from '@/lib/types'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://vxswear.com'

// Product data lives in the API/localStorage, so render per request.
export const dynamic = 'force-dynamic'
export const revalidate = 0

/** name + slogan + fabric + tags, deduped, for <meta name="keywords">. */
function productKeywords(product: Product): string[] {
  const tags = product.seoKeywords?.length ? product.seoKeywords : product.tags ?? []
  const base = [
    product.name,
    product.tagline,
    `${product.colorName} ${product.fabric}`.trim(),
    product.fabricGsm > 0
      ? `${product.fabricGsm} GSM ${product.category}`
      : product.category,
    'VXSWEAR',
    'Pakistan',
  ]
  return [...new Set([...base, ...tags].filter(Boolean))]
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string }
}): Promise<Metadata> {
  const product = await getProduct(params.slug)
  if (!product) return { title: 'Piece not found' }

  const description = `${product.tagline} ${product.fabric}${product.fabricGsm > 0 ? `, ${product.fabricGsm} GSM` : ''}. ${formatPKR(
    product.regularPrice,
  )} — Club member price ${formatPKR(
    product.memberPrice,
  )}. Complimentary delivery above Rs. 5,000 with Cash on Delivery across Pakistan.`
  const image = product.images[0] ?? product.lifestyleImage

  return {
    title: `${product.name} — ${product.fit}`,
    description,
    keywords: productKeywords(product),
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      type: 'website',
      url: `/product/${product.slug}`,
      siteName: 'VXSWEAR',
      title: `${product.name} · VXSWEAR`,
      description: product.tagline || description,
      images: image ? [{ url: image, alt: product.name, width: 1200, height: 1600 }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${product.name} · VXSWEAR`,
      description: product.tagline || description,
      images: image ? [image] : undefined,
    },
  }
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const product = await getProduct(params.slug)
  if (!product) notFound()

  const related = (await getProducts())
    .filter((p: Product) => p.collectionLine === product.collectionLine && p._id !== product._id)
    .slice(0, 4)

  // JSON-LD Product — PKR price + live availability for Google & social previews.
  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.tagline || product.description,
    sku: product.slug,
    category: product.category,
    material: product.fabric,
    color: product.colorName,
    image: [product.images[0], product.images[1], product.lifestyleImage].filter(Boolean),
    brand: { '@type': 'Brand', name: 'VXSWEAR' },
    offers: {
      '@type': 'Offer',
      url: `${SITE_URL}/product/${product.slug}`,
      priceCurrency: 'PKR',
      price: product.regularPrice,
      availability: `https://schema.org/${
        product.sizes.some((s) => s.stock > 0) ? 'InStock' : 'OutOfStock'
      }`,
      itemCondition: 'https://schema.org/NewCondition',
    },
  }
  if (product.rating > 0 && product.reviewsCount > 0) {
    jsonLd.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: product.rating,
      reviewCount: product.reviewsCount,
    }
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <ProductDetail product={product} related={related} />
    </>
  )
}

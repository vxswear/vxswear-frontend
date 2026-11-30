import type { Metadata } from 'next'
import ShopClient from '@/components/shop/ShopClient'

// Catalogue is uploaded from /admin — always render against the live API.
export const dynamic = 'force-dynamic'
export const revalidate = 0

const SHOP_DESCRIPTION =
  'Shop VXSWEAR — Heritage linen shirts, knit polos and tailored trousers, plus Contemporary heavyweight tees, brushed-fleece hoodies and ripstop cargos. Member pricing from the VXSWEAR Club. Complimentary delivery above Rs. 5,000.'

const SHOP_KEYWORDS = [
  'VXSWEAR',
  'shop Pakistani streetwear',
  'linen shirts Pakistan',
  'knit polos Karachi',
  'heavyweight hoodies Pakistan',
  'ripstop cargos',
  'quiet luxury Pakistan',
  'VXSWEAR Club member pricing',
]

const LINE_TITLES: Record<string, string> = {
  heritage: 'Heritage — Tailoring & Linen',
  contemporary: 'Contemporary — Heavyweight Streetwear',
}

export function generateMetadata({
  searchParams,
}: {
  searchParams: { collection?: string }
}): Metadata {
  const line =
    searchParams.collection === 'heritage' || searchParams.collection === 'contemporary'
      ? searchParams.collection
      : null
  const title = line ? LINE_TITLES[line] : 'Shop the Collection'

  return {
    title,
    description: SHOP_DESCRIPTION,
    keywords: SHOP_KEYWORDS,
    alternates: { canonical: line ? `/shop?collection=${line}` : '/shop' },
    openGraph: {
      type: 'website',
      url: '/shop',
      title: `${title} · VXSWEAR`,
      description: SHOP_DESCRIPTION,
    },
  }
}

export default function ShopPage({
  searchParams,
}: {
  searchParams: {
    collection?: string
    category?: string
    size?: string
    price?: string
    sort?: string
    q?: string
  }
}) {
  return (
    <ShopClient
      initial={{
        collection: searchParams.collection ?? 'all',
        category: searchParams.category ?? 'all',
        size: searchParams.size ?? 'all',
        price: searchParams.price ?? 'all',
        sort: searchParams.sort ?? 'newest',
        search: searchParams.q ?? '',
      }}
    />
  )
}

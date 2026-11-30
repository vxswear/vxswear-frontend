'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import FilterBar, { PRICE_RANGES, type ShopFilters } from './FilterBar'
import ProductGrid from '@/components/ProductGrid'
import Reveal from '@/components/Reveal'
import { filterProducts, getProducts, type ProductQuery } from '@/lib/api'
import { VXS_PRODUCTS } from '@/lib/catalog'
import type { Product } from '@/lib/types'

const HEADINGS: Record<string, { eyebrow: string; title: string; copy: string }> = {
  all: {
    eyebrow: 'Shop — The Collection',
    title: 'Every piece,\none house.',
    copy: 'Two lines, one standard. Filter by collection, category, size or budget — Heritage tailoring and Contemporary streetwear, side by side.',
  },
  heritage: {
    eyebrow: 'Shop — Heritage',
    title: 'Heritage',
    copy: 'European flax, fine-gauge knit and Super 120s wool. Tailored lines, warm neutral palette, no logos shouting.',
  },
  contemporary: {
    eyebrow: 'Shop — Contemporary',
    title: 'Contemporary',
    copy: 'Heavyweight, oversized, garment-washed. Brushed fleece and ripstop built for movement and for years of wear.',
  },
}

function toQuery(filters: ShopFilters): ProductQuery {
  const range = PRICE_RANGES[filters.price] ?? PRICE_RANGES.all
  return {
    collectionLine: filters.collection,
    category: filters.category,
    size: filters.size,
    sort: filters.sort,
    search: filters.search || undefined,
    minPrice: range.min,
    maxPrice: range.max,
  }
}

export default function ShopClient({ initial }: { initial: Partial<ShopFilters> }) {
  const router = useRouter()

  const [filters, setFilters] = useState<ShopFilters>({
    collection: initial.collection ?? 'all',
    category: initial.category ?? 'all',
    size: initial.size ?? 'all',
    price: initial.price ?? 'all',
    sort: initial.sort ?? 'newest',
    search: initial.search ?? '',
  })
  const [products, setProducts] = useState<Product[]>(() =>
    filterProducts(VXS_PRODUCTS, toQuery({ ...filters, category: 'all' })),
  )
  const [loading, setLoading] = useState(false)
  // Unfiltered catalog used only to derive the dynamic filter chips, so an
  // active filter never hides the other available lines/categories.
  const [catalog, setCatalog] = useState<Product[]>(() => filterProducts(VXS_PRODUCTS, {}))

  const query = useMemo(() => toQuery(filters), [filters])

  useEffect(() => {
    let alive = true
    getProducts({})
      .then((next) => alive && setCatalog(next))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    let alive = true
    setProducts(filterProducts(VXS_PRODUCTS, query))
    const timer = window.setTimeout(
      () => {
        setLoading(true)
        getProducts(query)
          .then((next) => alive && setProducts(next))
          .finally(() => alive && setLoading(false))
      },
      filters.search ? 260 : 0,
    )
    return () => {
      alive = false
      window.clearTimeout(timer)
    }
  }, [query, filters.search])

  // Keep filters shareable without hammering history
  useEffect(() => {
    const params = new URLSearchParams()
    if (filters.collection !== 'all') params.set('collection', filters.collection)
    if (filters.category !== 'all') params.set('category', filters.category)
    if (filters.size !== 'all') params.set('size', filters.size)
    if (filters.price !== 'all') params.set('price', filters.price)
    if (filters.sort !== 'newest') params.set('sort', filters.sort)
    if (filters.search) params.set('q', filters.search)

    const qs = params.toString()
    const current = window.location.search.replace(/^\?/, '')
    if (qs !== current) router.replace(qs ? `/shop?${qs}` : '/shop', { scroll: false })
  }, [filters, router])

  const heading = HEADINGS[filters.collection] ?? HEADINGS.all

  return (
    <>
      <section className="shell pb-10 pt-[calc(var(--nav-h)+4rem)]">
        <Reveal>
          <p className="eyebrow">{heading.eyebrow}</p>
          <h1 className="display mt-4 whitespace-pre-line text-huge text-ink">{heading.title}</h1>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
            <p className="max-w-[58ch] text-[15px] leading-relaxed text-muted">{heading.copy}</p>
            <p className="font-sans text-[10px] uppercase tracking-wide2 text-muted">
              Rs. 3,400 – Rs. 6,800 · Complimentary delivery above Rs. 5,000
            </p>
          </div>
        </Reveal>
      </section>

      <FilterBar
        filters={filters}
        onChange={(patch) => setFilters((prev) => ({ ...prev, ...patch }))}
        onClear={() =>
          setFilters({
            collection: 'all',
            category: 'all',
            size: 'all',
            price: 'all',
            sort: 'newest',
            search: '',
          })
        }
        resultCount={products.length}
        products={catalog}
      />

      <section className="shell section-pad pt-14">
        <div className="relative">
          <motion.span
            aria-hidden
            className="absolute -top-6 left-0 h-px origin-left bg-bronze"
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: loading ? 1 : 0, opacity: loading ? 1 : 0 }}
            transition={{ duration: loading ? 0.8 : 0.3, ease: [0.22, 1, 0.36, 1] }}
            style={{ width: '30%' }}
          />
          <motion.div
            key={`${filters.collection}-${filters.category}-${filters.size}-${filters.price}-${filters.sort}-${filters.search}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: loading ? 0.55 : 1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <ProductGrid products={products} columns={4} priorityCount={4} />
          </motion.div>
        </div>
      </section>
    </>
  )
}

'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import ProductGrid from './ProductGrid'
import Reveal from './Reveal'
import { filterProducts, getProducts } from '@/lib/api'
import { VXS_PRODUCTS } from '@/lib/catalog'
import type { Product } from '@/lib/types'

const EASE = [0.22, 1, 0.36, 1] as const

/**
 * Featured edit — a four-column grid of the house's current picks. Dual pricing
 * and the editorial hover treatment come from ProductCard.
 */
export default function FeaturedDrops() {
  const [products, setProducts] = useState<Product[]>(() =>
    filterProducts(VXS_PRODUCTS, { featured: true }),
  )

  useEffect(() => {
    let alive = true
    setProducts(filterProducts(VXS_PRODUCTS, { featured: true }))
    getProducts({ featured: true }).then((next) => {
      if (alive && next.length) setProducts(next)
    })
    return () => {
      alive = false
    }
  }, [])

  return (
    <section id="featured" className="section-pad">
      <div className="shell">
        <Reveal className="flex flex-wrap items-end justify-between gap-8">
          <div className="max-w-2xl">
            <p className="eyebrow">Featured — The Collection</p>
            <motion.h2
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-10%' }}
              transition={{ duration: 1, ease: EASE }}
              className="display mt-4 text-huge text-ink"
            >
              The quiet pieces
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-10%' }}
              transition={{ duration: 1, delay: 0.1, ease: EASE }}
              className="mt-5 max-w-[56ch] text-[15px] leading-relaxed text-muted"
            >
              European flax and Super 120s wool from the Heritage line, heavyweight fleece and
              ripstop from Contemporary. Cut close, finished clean, made to be worn twice a week.
            </motion.p>
          </div>

          <Link
            href="/shop"
            className="group flex items-center gap-3 font-sans text-[10px] uppercase tracking-wide2 text-ink"
          >
            <span className="link-line">View all {products.length} pieces</span>
            <span className="grid h-10 w-10 place-items-center border border-line transition-all duration-700 ease-vxs group-hover:-translate-y-0.5 group-hover:border-bronze group-hover:text-bronze">
              <ArrowUpRight size={15} strokeWidth={1.5} />
            </span>
          </Link>
        </Reveal>

        <ProductGrid products={products} columns={4} className="mt-14" priorityCount={4} />
      </div>
    </section>
  )
}

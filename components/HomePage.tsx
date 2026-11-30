'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import Hero from '@/components/Hero'
import Marquee from '@/components/Marquee'
import FeaturedDrops from '@/components/FeaturedDrops'
import Lookbook from '@/components/Lookbook'
import TrendingSlider from '@/components/TrendingSlider'
import ServiceStrip from '@/components/ServiceStrip'
import Reveal from '@/components/Reveal'
import { getProducts } from '@/lib/api'
import { useSiteContent } from '@/lib/useSiteContent'
import type { Product } from '@/lib/types'
import { CLUB_MEMBERSHIP_PRICE, formatPKR } from '@/lib/utils'

const EASE = [0.22, 1, 0.36, 1] as const

const HOUSE_STATS = [
  { k: 'Founded', v: 'Karachi, 2026' },
  { k: 'Lines', v: 'Heritage · Contemporary' },
  { k: 'Weights', v: '150–400 GSM' },
]

const CLUB_BENEFITS = [
  'Member pricing on every piece, for life',
  'Early access to new drops and restocks',
  'Complimentary size exchanges, always',
  'Priority dispatch on every order',
]

export default function HomePage() {
  // Newest-first rail across both collection lines — fetched from the API so a
  // product created in /admin shows up here immediately.
  const [trending, setTrending] = useState<Product[]>([])
  const { philosophy, club } = useSiteContent()

  useEffect(() => {
    let alive = true
    getProducts({ sort: 'newest' })
      .then((rows) => {
        if (alive) setTrending(rows)
      })
      .catch(() => {
        /* offline — the rail stays hidden (TrendingSlider renders nothing when empty) */
      })
    return () => {
      alive = false
    }
  }, [])

  return (
    <>
      <Hero />
      <Marquee />

      {/* Philosophy — the house and its craft */}
      <section id="philosophy" className="section-pad">
        <div className="shell grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <Reveal>
            <p className="eyebrow">{philosophy.eyebrow}</p>
            <motion.h2
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-10%' }}
              transition={{ duration: 1, ease: EASE }}
              className="display mt-5 text-huge text-ink"
            >
              {philosophy.heading}
            </motion.h2>
          </Reveal>

          <Reveal delay={0.1} className="prose-vxs space-y-6 lg:pt-4">
            {philosophy.body
              .split('\n\n')
              .filter((paragraph) => paragraph.trim().length > 0)
              .map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}

            <dl className="grid grid-cols-3 gap-5 border-t border-line pt-6">
              {HOUSE_STATS.map((stat) => (
                <div key={stat.k}>
                  <dt className="font-sans text-[10px] uppercase tracking-wide2 text-muted">
                    {stat.k}
                  </dt>
                  <dd className="mt-2 font-display text-base uppercase tracking-tight text-ink">
                    {stat.v}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      <FeaturedDrops />
      <Lookbook />
      <ServiceStrip />

      {/* VXSWEAR Club invitation */}
      <section className="section-pad">
        <div className="shell">
          <Reveal className="relative overflow-hidden border border-line bg-surface/60 px-8 py-14 sm:px-14 sm:py-20 lg:px-20">
            <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-16">
              <div>
                <p className="eyebrow">{club.eyebrow}</p>
                <h2 className="display mt-5 text-huge text-ink">{club.heading}</h2>
                <p className="mt-6 max-w-[52ch] text-[15px] leading-relaxed text-muted">
                  {club.description}
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-6">
                  <Link href="/membership" className="btn-solid">
                    {club.ctaLabel}
                    <ArrowUpRight size={15} strokeWidth={1.5} />
                  </Link>
                  <span className="font-display text-2xl text-bronze">
                    {formatPKR(CLUB_MEMBERSHIP_PRICE)}{' '}
                    <span className="font-sans text-[10px] uppercase tracking-wide2 text-muted">
                      · Lifetime
                    </span>
                  </span>
                </div>
              </div>

              <ul className="flex flex-col">
                {CLUB_BENEFITS.map((benefit) => (
                  <li
                    key={benefit}
                    className="border-t border-line py-4 font-sans text-[13px] leading-snug text-ink last:border-b"
                  >
                    {benefit}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      <TrendingSlider products={trending} title="New Arrivals" eyebrow="Just landed" />
      <Marquee
        items={['HERITAGE & CONTEMPORARY', 'MADE FOR PAKISTAN', 'COD AVAILABLE', 'RS. 300 LIFETIME CLUB']}
        reverse
        speed={40}
      />
    </>
  )
}

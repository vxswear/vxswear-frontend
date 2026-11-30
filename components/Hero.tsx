'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import SmartImage from './SmartImage'
import MagneticButton from './MagneticButton'
import { scrollToTarget } from '@/lib/scroll'
import { getProducts } from '@/lib/api'
import { useSiteContent } from '@/lib/useSiteContent'

const EASE = [0.22, 1, 0.36, 1] as const

const STATS = [
  { k: 'Weight', v: '150–400 GSM' },
  { k: 'Lines', v: 'Heritage · Contemporary' },
  { k: 'Delivery', v: 'COD Nationwide' },
]

/**
 * Old-money editorial split hero: copy on the left, the uploaded plate framed
 * on the right. The image never sits behind the text, so the fixed header and
 * the serif headline stay legible over any upload.
 */
export default function Hero() {
  const { hero } = useSiteContent()
  // Admin-uploaded hero plate wins; otherwise real catalogue imagery — never a
  // placeholder campaign plate.
  const [plate, setPlate] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    getProducts({ sort: 'newest' }).then((rows) => {
      if (!alive) return
      const hit = rows.find((p) => p.lifestyleImage || p.images?.[0])
      setPlate(hit ? hit.lifestyleImage || hit.images?.[0] : null)
    })
    return () => {
      alive = false
    }
  }, [])

  const headline = hero.headline.split('\n').filter((line) => line.trim().length > 0)
  const cover = hero.image || plate

  return (
    <section className="relative overflow-hidden bg-canvas pb-16 pt-[calc(var(--nav-h)+3rem)] sm:pb-20 lg:pb-24">
      <div className="shell">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left — editorial copy on warm alabaster */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{
              hidden: {},
              visible: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
            }}
            className="lg:col-span-5"
          >
            <motion.p
              variants={{
                hidden: { opacity: 0, y: 18 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
              }}
              className="eyebrow"
            >
              {hero.eyebrow}
            </motion.p>

            <h1 className="mt-6 text-balance">
              {headline.map((line, i) => (
                <span key={line} className="block overflow-hidden">
                  <motion.span
                    variants={{
                      hidden: { y: '118%' },
                      visible: { y: '0%', transition: { duration: 1.05, delay: i * 0.06, ease: EASE } },
                    }}
                    className="display block text-huge text-ink"
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
            </h1>

            <motion.p
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } },
              }}
              className="display mt-7 max-w-[46ch] text-2xl italic leading-snug text-ink/80 sm:text-3xl"
            >
              {hero.subtitle}
            </motion.p>

            <motion.div
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.9, delay: 0.1, ease: EASE } },
              }}
              className="mt-9 flex flex-wrap items-center gap-5"
            >
              <MagneticButton href={hero.ctaHref || '/shop'} variant="outline">
                {hero.ctaLabel}
                <ArrowUpRight size={15} strokeWidth={1.5} />
              </MagneticButton>
              <button
                onClick={() => scrollToTarget('#lookbook', -40)}
                className="link-line font-sans text-[11px] uppercase tracking-wide2 text-muted transition-colors duration-700 hover:text-ink"
              >
                View the Lookbook
              </button>
            </motion.div>

            <motion.dl
              variants={{
                hidden: { opacity: 0 },
                visible: { opacity: 1, transition: { duration: 1, delay: 0.35 } },
              }}
              className="mt-16 grid max-w-2xl grid-cols-2 gap-6 border-t border-line pt-6 sm:grid-cols-3"
            >
              {STATS.map((stat) => (
                <div key={stat.k}>
                  <dt className="font-sans text-[10px] uppercase tracking-wide2 text-muted">
                    {stat.k}
                  </dt>
                  <dd className="mt-2 font-display text-base uppercase tracking-tight text-ink">
                    {stat.v}
                  </dd>
                </div>
              ))}
            </motion.dl>
          </motion.div>

          {/* Right — the uploaded plate, framed. Never overlaps the copy. */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden bg-[#F7F7F7]">
              {cover ? (
                <SmartImage
                  src={cover}
                  alt="VXSWEAR campaign"
                  prompt="editorial fashion campaign photograph for a quiet luxury house"
                  priority
                  sizes="(min-width: 1024px) 58vw, 100vw"
                  className="aspect-[4/3] w-full"
                  imgClassName="object-top"
                />
              ) : (
                <div className="aspect-[4/3] w-full" aria-hidden />
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 hidden items-center justify-between lg:flex">
          <button
            onClick={() => scrollToTarget('#featured', -40)}
            className="group flex items-center gap-3 font-sans text-[10px] uppercase tracking-wide2 text-muted transition-colors duration-700 hover:text-ink"
          >
            <span className="grid h-10 w-10 place-items-center border border-line transition-transform duration-700 ease-vxs group-hover:translate-y-1">
              <ArrowDown size={15} strokeWidth={1.5} />
            </span>
            Scroll
          </button>
          <p className="font-sans text-[10px] uppercase tracking-wide2 text-muted">
            Complimentary delivery above Rs. 5,000 · COD nationwide
          </p>
        </div>
      </div>
    </section>
  )
}

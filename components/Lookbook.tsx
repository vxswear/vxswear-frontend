'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from 'framer-motion'
import { ArrowUpRight, MoveRight } from 'lucide-react'
import SmartImage from './SmartImage'
import MagneticButton from './MagneticButton'
import { getProducts } from '@/lib/api'
import { LOOKBOOK } from '@/lib/catalog'
import { useSiteContent } from '@/lib/useSiteContent'
import { cn, COLLECTION_LABEL } from '@/lib/utils'
import type { Product } from '@/lib/types'

// Registered at module scope so ScrollTrigger tweens below never warn.
gsap.registerPlugin(ScrollTrigger)

// The showcase lookbook only ever features the two house lines.
type LookbookLine = 'heritage' | 'contemporary'
const CHAPTERS: LookbookLine[] = ['heritage', 'contemporary']

/**
 * The house's two lines, set side by side. ScrollTrigger pins the stage and
 * scrubs an asymmetric two-column composition — Heritage tailoring phasing
 * into Contemporary streetwear — each chapter carrying its own parallax plate
 * and a quiet CTA into the matching collection.
 */
export default function Lookbook() {
  const root = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const { lookbook, collections } = useSiteContent()
  // Chapter plates come from real catalogue photography for that line.
  const [media, setMedia] = useState<Partial<Record<LookbookLine, string>>>({})

  useEffect(() => {
    let alive = true
    getProducts().then((rows: Product[]) => {
      if (!alive) return
      const next: Partial<Record<LookbookLine, string>> = {}
      CHAPTERS.forEach((line) => {
        const hit = rows.find((p) => p.collectionLine === line && (p.lifestyleImage || p.images?.[0]))
        if (hit) next[line] = hit.lifestyleImage || hit.images?.[0]
      })
      setMedia(next)
    })
    return () => {
      alive = false
    }
  }, [])

  // Layout effect (not useEffect): ScrollTrigger's `pin: true` wraps this
  // section in a pin-spacer. React only runs layout-effect cleanups during the
  // deletion commit, so the context must revert (unwrapping the pin) before
  // React removes the node — otherwise it throws removeChild NotFoundError
  // on client-side navigation.
  useLayoutEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()

      mm.add('(min-width: 1024px)', () => {
        gsap.set('.lb-copy-b', { autoAlpha: 0, yPercent: 12 })
        gsap.set('.lb-media-b', { autoAlpha: 0, yPercent: 6 })

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: '+=170%',
            scrub: 0.6,
            pin: true,
            anticipatePin: 1,
          },
        })

        tl.to('.lb-progress', { scaleY: 1, duration: 1 }, 0)
          .to('.lb-copy-a', { autoAlpha: 0, yPercent: -12, duration: 0.4 }, 0.06)
          .to('.lb-media-a', { autoAlpha: 0, yPercent: -8, scale: 1.05, duration: 0.42 }, 0)
          .to('.lb-copy-b', { autoAlpha: 1, yPercent: 0, duration: 0.42 }, 0.46)
          .to('.lb-media-b', { autoAlpha: 1, yPercent: 0, duration: 0.46 }, 0.42)
          .to('.lb-counter-a', { autoAlpha: 0, duration: 0.18 }, 0.34)
          .to('.lb-counter-b', { autoAlpha: 1, duration: 0.18 }, 0.5)
      })

      mm.add('(max-width: 1023px)', () => {
        gsap.utils.toArray<HTMLElement>('.lb-plate').forEach((plate) => {
          gsap.fromTo(
            plate,
            { yPercent: -6 },
            {
              yPercent: 8,
              ease: 'none',
              scrollTrigger: { trigger: plate, start: 'top bottom', end: 'bottom top', scrub: true },
            },
          )
        })
      })

      return () => mm.revert()
    }, root)

    return () => ctx.revert()
  }, [reduced])

  return (
    <section id="lookbook" ref={root} className="relative bg-canvas">
      <div className="lg:flex lg:h-[100svh] lg:items-center">
        <div className="shell w-full py-20 lg:py-0">
          <div className="mb-10 flex items-end justify-between gap-6">
            <div>
              <p className="eyebrow">{lookbook.eyebrow}</p>
              <h2 className="display mt-4 text-huge text-ink">
                {lookbook.heading.split('\n').map((line, i) => (
                  <span key={`${line}-${i}`} className="block">
                    {line}
                  </span>
                ))}
              </h2>
              {lookbook.subtext ? (
                <p className="mt-5 max-w-[52ch] text-[15px] leading-relaxed text-muted">
                  {lookbook.subtext}
                </p>
              ) : null}
            </div>
            <div className="relative hidden h-6 w-24 shrink-0 lg:block">
              <span className="lb-counter-a absolute bottom-0 right-0 font-sans text-[10px] uppercase tracking-wide2 text-ink">
                01 / 02
              </span>
              <span className="lb-counter-b absolute bottom-0 right-0 font-sans text-[10px] uppercase tracking-wide2 text-bronze opacity-0">
                02 / 02
              </span>
            </div>
          </div>

          <div className="relative lg:min-h-[58vh]">
            <div className="absolute -left-6 top-0 hidden h-full w-px bg-line lg:block xl:-left-12">
              <div className="lb-progress h-full w-px origin-top scale-y-0 bg-bronze" />
            </div>

            {CHAPTERS.map((key, index) => {
              const chapter = LOOKBOOK[key]
              const copy = collections[key]
              const title = copy?.title || chapter.title
              const body = copy?.description || chapter.body
              // Admin banner wins, then the lookbook editorial plate, then real
              // catalogue photography for that line.
              const plateSrc =
                copy?.image || (key === 'heritage' ? lookbook.image : '') || media[key]
              const isSecond = index === 1
              return (
                <article
                  key={key}
                  className={cn(
                    'lb-chapter',
                    isSecond ? 'mt-24 lg:absolute lg:inset-0 lg:mt-0' : 'lg:absolute lg:inset-0',
                  )}
                >
                  <div
                    className={cn(
                      'grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16',
                      isSecond && 'lg:[&>*:first-child]:order-2',
                    )}
                  >
                    <div className={cn('lb-plate', isSecond ? 'lb-media-b' : 'lb-media-a')}>
                      <div className="relative aspect-[4/5] overflow-hidden bg-surface lg:aspect-[5/6]">
                        <div className="absolute inset-0 h-full w-full">
                          <SmartImage
                            src={plateSrc}
                            alt={title.replace('\n', ' ')}
                            prompt={`editorial fashion campaign photograph representing ${
                              key === 'heritage'
                                ? 'quiet luxury tailoring, linen and wool suiting, soft overcast daylight, muted warm neutral palette'
                                : 'heavyweight streetwear, oversized silhouettes, soft natural light, quiet luxury campaign framing'
                            }, luxury brand lookbook, full-bleed composition, shot on medium format`}
                            label={chapter.eyebrow}
                            sizes="(max-width: 1024px) 100vw, 50vw"
                            className="h-full w-full"
                          />
                        </div>
                        <div className="absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent" />
                        <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4">
                          <p className="font-sans text-[10px] uppercase tracking-wide2 text-canvas/90">
                            {chapter.eyebrow}
                          </p>
                          <span className="font-sans text-[10px] uppercase tracking-wide2 text-muted-dark">
                            0{index + 1}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className={cn(isSecond ? 'lb-copy-b' : 'lb-copy-a', 'will-move')}>
                      <p className="eyebrow">{chapter.eyebrow}</p>
                      <h3 className="display mt-5 whitespace-pre-line text-4xl leading-[0.95] text-ink sm:text-5xl xl:text-6xl">
                        {title}
                      </h3>
                      <p className="mt-6 max-w-[54ch] text-[15px] leading-relaxed text-muted">
                        {body}
                      </p>

                      <dl className="mt-8 grid grid-cols-3 gap-5 border-t border-line pt-5">
                        {chapter.stats.map((stat) => (
                          <div key={stat.k}>
                            <dt className="font-sans text-[9px] uppercase tracking-wide2 text-muted">
                              {stat.k}
                            </dt>
                            <dd className="mt-2 font-display text-[13px] uppercase tracking-tight text-ink">
                              {stat.v}
                            </dd>
                          </div>
                        ))}
                      </dl>

                      <div className="mt-9 flex flex-wrap items-center gap-4">
                        <MagneticButton
                          href={`/shop?collection=${key}`}
                          variant={isSecond ? 'outline' : 'solid'}
                        >
                          Shop {COLLECTION_LABEL[key]}
                          <ArrowUpRight size={15} strokeWidth={1.5} />
                        </MagneticButton>
                        <span className="flex items-center gap-2 font-sans text-[10px] uppercase tracking-wide2 text-muted">
                          <MoveRight size={14} strokeWidth={1.5} />
                          {isSecond
                            ? 'Complimentary delivery above Rs. 5,000'
                            : 'Keep scrolling to the next line'}
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

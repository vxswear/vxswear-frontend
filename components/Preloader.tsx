'use client'

import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { lockScroll } from '@/lib/scroll'

const WORD = 'VXSWEAR'
const SEEN_KEY = 'vxs.preloaded.v1'

/**
 * 1-second kinetic curtain reveal. Plays once per browsing session, then
 * unmounts itself completely so it can never hold the page back.
 */
export default function Preloader() {
  const [gone, setGone] = useState(false)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const alreadySeen = sessionStorage.getItem(SEEN_KEY) === '1'
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (alreadySeen || reduced) {
      setGone(true)
      return
    }
    sessionStorage.setItem(SEEN_KEY, '1')

    const node = root.current
    if (!node) return

    lockScroll(true)

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'expo.out' },
        onComplete: () => {
          lockScroll(false)
          setGone(true)
        },
      })

      tl.from('.curtain-letter', {
        yPercent: 118,
        duration: 0.85,
        stagger: 0.028,
      })
        .from('.curtain-rule', { scaleX: 0, duration: 0.5 }, 0.1)
        .to('.curtain-copy', { opacity: 0, duration: 0.28 }, 0.72)
        .to(
          '.curtain-panel',
          { yPercent: -101, duration: 0.78, stagger: 0.055, ease: 'expo.inOut' },
          0.7,
        )
    }, node)

    return () => {
      ctx.revert()
      lockScroll(false)
    }
  }, [])

  if (gone) return null

  return (
    <div
      ref={root}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[120] overflow-hidden"
    >
      <div className="absolute inset-0 flex">
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="curtain-panel h-full flex-1 bg-[#000000]"
            style={{ willChange: 'transform' }}
          />
        ))}
      </div>

      <div className="curtain-copy absolute inset-0 flex flex-col items-center justify-center gap-5">
        <div className="overflow-hidden">
          <h1 className="flex text-[15vw] leading-[0.8] tracking-[-0.05em] text-[#FFFFFF] sm:text-[11vw]">
            {WORD.split('').map((letter, i) => (
              <span key={i} className="curtain-letter inline-block font-display uppercase">
                {letter}
              </span>
            ))}
          </h1>
        </div>
        <div className="curtain-rule h-px w-[min(70vw,520px)] origin-left bg-[#FFFFFF]" />
        <p className="font-mono text-[10px] uppercase tracking-[0.42em] text-[#A3A3A3]">
          Dual-Vibe Collection · 2026
        </p>
      </div>
    </div>
  )
}

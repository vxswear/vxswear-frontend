'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Check } from 'lucide-react'
import { PageShell } from '@/components/PageShell'
import { useAuth } from '@/components/providers/AuthProvider'
import { useCart } from '@/components/providers/CartProvider'
import { localProducts } from '@/lib/api'
import { CLUB_MEMBERSHIP_PRICE, formatPKR } from '@/lib/utils'
import type { Product } from '@/lib/types'

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

const BENEFITS: { title: string; body: string }[] = [
  {
    title: 'Member prices on every piece',
    body: 'One Club price replaces the shelf price across both lines — Heritage and Contemporary. No codes, no seasonal windows, no exceptions.',
  },
  {
    title: 'Lifetime validity',
    body: 'A single activation unlocks member pricing for life. There is nothing to renew and nothing to cancel.',
  },
  {
    title: 'Early access to releases',
    body: 'Members meet each drop before it reaches the shop floor — a quiet advantage, kept for those who belong.',
  },
  {
    title: 'Recognised at checkout',
    body: 'Sign in and your Club price applies automatically, wherever you are in the house.',
  },
]

export default function MembershipPage() {
  const { user, ready, isMember } = useAuth()
  const { count } = useCart()
  const router = useRouter()
  const reduce = useReducedMotion()

  const [added, setAdded] = useState(false)
  const [example, setExample] = useState<Product | null>(null)

  // Read the catalogue after mount so the worked example reflects any local edits.
  useEffect(() => {
    const products = localProducts()
    setExample(products.find((p) => p.slug === 'riviera-linen-shirt') ?? products[0] ?? null)
  }, [])

  const saving = example ? example.regularPrice - example.memberPrice : 0

  function handleJoin() {
    // Queue the Club upgrade for checkout instead of granting it locally.
    window.localStorage.setItem('vxs.club.optin', '1')
    setAdded(true)
    window.setTimeout(() => router.push(count > 0 ? '/checkout' : '/shop'), 900)
  }

  const rise = (delay = 0) => ({
    initial: reduce ? (false as const) : { opacity: 0, y: 18 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-10%' },
    transition: { duration: 0.9, ease: EASE, delay: reduce ? 0 : delay },
  })

  return (
    <PageShell eyebrow="Membership" title="The Club" width="wide">
      <div className="max-w-[68ch]">
        <motion.p {...rise(0)} className="text-[17px] leading-[1.85] text-muted">
          VXSWEAR Club is a Rs. {CLUB_MEMBERSHIP_PRICE} lifetime membership that folds the shelf
          price away. Join once, and every piece thereafter is offered at its member price — across
          both the Heritage and Contemporary lines.
        </motion.p>
        <motion.p {...rise(0.08)} className="mt-5 text-[17px] leading-[1.85] text-muted">
          It is not a points scheme and it does not expire. It is simply the house recognising the
          people who wear it.
        </motion.p>
      </div>

      {/* ---------------- Benefits ---------------- */}
      <section className="mt-20">
        <motion.p {...rise(0)} className="eyebrow">
          What membership includes
        </motion.p>

        <ul className="mt-8 border-t border-line">
          {BENEFITS.map((benefit, i) => (
            <motion.li
              key={benefit.title}
              {...rise(Math.min(i, 3) * 0.06)}
              className="grid gap-3 border-b border-line py-8 md:grid-cols-[3.5rem_1fr] md:gap-8"
            >
              <span className="font-sans text-[10px] uppercase tracking-wide2 text-bronze">
                {String(i + 1).padStart(2, '0')}
              </span>
              <div>
                <h2 className="display text-2xl text-ink md:text-3xl">{benefit.title}</h2>
                <p className="mt-3 max-w-[58ch] text-[15px] leading-[1.8] text-muted">
                  {benefit.body}
                </p>
              </div>
            </motion.li>
          ))}
        </ul>
      </section>

      {/* ---------------- Worked example ---------------- */}
      {example ? (
        <motion.section
          {...rise(0)}
          className="mt-20 border border-line bg-surface/60 px-7 py-10 sm:px-10 sm:py-12"
        >
          <p className="eyebrow">Worked example</p>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
            <div className="max-w-[34ch]">
              <h2 className="display text-3xl text-ink md:text-4xl">{example.name}</h2>
              <p className="mt-3 font-sans text-[13px] leading-relaxed text-muted">
                {example.tagline}
              </p>
            </div>

            <dl className="flex flex-wrap items-end gap-x-12 gap-y-6 font-sans">
              <div>
                <dt className="label">Shelf price</dt>
                <dd className="text-lg text-muted line-through">
                  {formatPKR(example.regularPrice)}
                </dd>
              </div>
              <div>
                <dt className="label">Club price</dt>
                <dd className="display text-3xl text-bronze">{formatPKR(example.memberPrice)}</dd>
              </div>
              <div>
                <dt className="label">You save</dt>
                <dd className="text-lg text-ink">{formatPKR(saving)}</dd>
              </div>
            </dl>
          </div>
          <p className="mt-8 max-w-[60ch] font-sans text-[13px] leading-relaxed text-muted">
            That is a single piece. The saving repeats across the wardrobe — which is how a Rs.{' '}
            {CLUB_MEMBERSHIP_PRICE} membership quietly pays for itself.
          </p>
        </motion.section>
      ) : null}

      {/* ---------------- Join ---------------- */}
      <section className="mt-20 border-t border-line pt-12">
        <div className="flex flex-wrap items-start justify-between gap-10">
          <div className="max-w-[42ch]">
            <h2 className="display text-3xl text-ink md:text-4xl">
              {isMember ? 'You are a member' : 'Join the Club'}
            </h2>

            {isMember ? (
              <p className="mt-4 text-[15px] leading-[1.8] text-muted">
                You are a member — member prices are now active. Every piece you view and add is
                already priced at your Club rate.
              </p>
            ) : (
              <p className="mt-4 text-[15px] leading-[1.8] text-muted">
                A one-time {formatPKR(CLUB_MEMBERSHIP_PRICE)}. Lifetime validity. Member pricing on
                everything, from today onward.
              </p>
            )}
          </div>

          <div className="flex flex-col items-start gap-4">
            {isMember ? (
              <>
                <span className="inline-flex items-center gap-3 border border-bronze px-5 py-3 font-sans text-[11px] uppercase tracking-wide2 text-bronze">
                  <Check size={15} strokeWidth={1.8} />
                  VXSWEAR Club Member
                </span>
                <Link href="/shop" className="btn-outline">
                  Shop member prices
                  <ArrowRight size={15} strokeWidth={1.8} />
                </Link>
              </>
            ) : ready && user ? (
              <>
                <button type="button" onClick={handleJoin} disabled={added} className="btn-acid">
                  <Check size={15} strokeWidth={1.8} />
                  {added
                    ? 'Added to checkout'
                    : `Join the Club — ${formatPKR(CLUB_MEMBERSHIP_PRICE)}`}
                </button>
                {added ? (
                  <p
                    role="status"
                    className="max-w-[34ch] font-sans text-[11px] uppercase tracking-wide2 text-bronze"
                  >
                    {formatPKR(CLUB_MEMBERSHIP_PRICE)} Club Membership added — billed at checkout.
                  </p>
                ) : null}
              </>
            ) : (
              <>
                <Link href="/auth/register" className="btn-solid">
                  Join the Club — {formatPKR(CLUB_MEMBERSHIP_PRICE)}
                  <ArrowRight size={15} strokeWidth={1.8} />
                </Link>
                <p className="max-w-[34ch] font-sans text-[11px] uppercase tracking-wide2 text-muted">
                  Create an account to join. Already with us?{' '}
                  <Link href="/auth/login" className="link-line text-ink">
                    Sign in
                  </Link>
                </p>
              </>
            )}
          </div>
        </div>
      </section>
    </PageShell>
  )
}

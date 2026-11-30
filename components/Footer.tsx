'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Instagram, Mail, MessageCircle, Music2 } from 'lucide-react'
import { useSiteContent } from '@/lib/useSiteContent'

const COLUMNS = [
  {
    title: 'Shop',
    links: [
      { label: 'All Products', href: '/shop' },
      { label: 'Heritage', href: '/shop?collection=heritage' },
      { label: 'Contemporary', href: '/shop?collection=contemporary' },
      { label: 'New Drop', href: '/shop?sort=newest' },
      { label: 'The Club', href: '/membership' },
    ],
  },
  {
    title: 'Client Care',
    links: [
      { label: 'Track Order', href: '/track-order' },
      { label: 'Shipping Policy', href: '/shipping-policy' },
      { label: 'Returns & Exchanges', href: '/return-policy' },
      { label: 'Membership', href: '/membership' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy Policy', href: '/privacy-policy' },
      { label: 'Terms of Service', href: '/terms' },
      { label: 'Admin', href: '/admin' },
    ],
  },
]

const SOCIALS = [
  { Icon: Instagram, label: 'Instagram', href: '#' },
  { Icon: MessageCircle, label: 'WhatsApp', href: '#' },
  { Icon: Music2, label: 'TikTok', href: '#' },
  { Icon: Mail, label: 'Email', href: 'mailto:vxswear@gmail.com' },
]

export default function Footer() {
  const [email, setEmail] = useState('')
  const [joined, setJoined] = useState(false)
  const { footer, header } = useSiteContent()
  const socials = SOCIALS.map((social) => {
    if (social.label === 'Email') return { ...social, href: `mailto:${footer.email}` }
    if (social.label === 'WhatsApp') {
      const digits = footer.whatsapp.replace(/[^\d]/g, '')
      return { ...social, href: digits ? `https://wa.me/${digits}` : social.href }
    }
    return social
  })

  return (
    <footer className="relative overflow-hidden border-t border-line bg-canvas">
      <div className="shell pb-14 pt-24">
        <div className="grid gap-16 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="eyebrow">Newsletter</p>
            <h2 className="display mt-5 max-w-[16ch] text-4xl text-ink sm:text-5xl">
              {footer.newsletterHeading}
            </h2>
            <p className="mt-5 max-w-[46ch] text-[15px] leading-relaxed text-muted">
              {footer.newsletterText}
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!email.includes('@')) return
                setJoined(true)
                setEmail('')
              }}
              className="mt-8 flex max-w-lg items-center gap-4 border-b border-line focus-within:border-ink"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
                aria-label="Email address"
                className="w-full bg-transparent py-3 font-sans text-[15px] text-ink outline-none placeholder:text-muted/60"
              />
              <button
                type="submit"
                className="flex shrink-0 items-center gap-2 py-3 font-sans text-[10px] uppercase tracking-wide2 text-ink transition-colors duration-500 hover:text-bronze"
              >
                {joined ? 'Joined' : 'Subscribe'}
                <ArrowRight size={14} strokeWidth={1.5} />
              </button>
            </form>
            {joined ? (
              <p className="mt-3 font-sans text-[10px] uppercase tracking-wide2 text-bronze">
                You are on the list.
              </p>
            ) : null}

            <div className="mt-10 flex items-center gap-3">
              {socials.map(({ Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="grid h-10 w-10 place-items-center border border-line text-ink transition-all duration-500 ease-vxs hover:border-ink hover:bg-ink hover:text-canvas"
                >
                  <Icon size={16} strokeWidth={1.5} />
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <p className="eyebrow">{col.title}</p>
                <ul className="mt-5 flex flex-col gap-3">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="link-line text-[14px] text-muted transition-colors duration-500 hover:text-ink"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-20 select-none overflow-hidden">
          <p className="wordmark whitespace-nowrap text-[16vw] leading-[0.8] text-ink/10">
            {header.wordmark}
          </p>
        </div>

        <div className="mt-10 flex flex-col gap-6 border-t border-line pt-8 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-1.5 font-sans text-[12px] text-muted">
            <p className="max-w-[46ch] leading-relaxed">{footer.bio}</p>
            <span className="mt-3">{footer.email}</span>
            <span>{footer.whatsapp}</span>
            <span>{footer.location}</span>
          </div>
          <div className="flex flex-col gap-3 font-sans text-[10px] uppercase tracking-wide2 text-muted sm:items-end">
            <span className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span>Cash on Delivery</span>
              <span className="text-bronze" aria-hidden>
                ◆
              </span>
              <span>PayFast · Safepay</span>
            </span>
            <span>{footer.copyright}</span>
          </div>
        </div>
      </div>
    </footer>
  )
}

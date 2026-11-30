'use client'

import { BadgePercent, RefreshCcw, ShieldCheck, Truck } from 'lucide-react'
import Reveal from './Reveal'

const ITEMS = [
  {
    Icon: Truck,
    title: 'Free Delivery Above Rs. 5,000',
    copy: 'Flat Rs. 250 below that. Karachi, Lahore and Islamabad in 2–3 days, nationwide in 3–5.',
  },
  {
    Icon: ShieldCheck,
    title: 'Cash on Delivery',
    copy: 'Pay the courier when the parcel lands. Available in every city we ship to.',
  },
  {
    Icon: BadgePercent,
    title: 'Prepaid Saves Rs. 150',
    copy: 'Pay by PayFast or Safepay and we knock Rs. 150 off the total instantly.',
  },
  {
    Icon: RefreshCcw,
    title: '7-Day Returns',
    copy: 'Unworn, tags on. One free size exchange per order across Pakistan.',
  },
]

export default function ServiceStrip() {
  return (
    <section className="border-y border-line bg-surface/50">
      <div className="shell grid gap-px py-0 sm:grid-cols-2 lg:grid-cols-4">
        {ITEMS.map((item, i) => (
          <Reveal
            key={item.title}
            delay={i * 0.06}
            className="flex flex-col gap-4 border-line py-10 sm:border-l sm:pl-8 sm:first:border-l-0 sm:first:pl-0"
          >
            <item.Icon size={20} strokeWidth={1.4} className="text-bronze" />
            <h3 className="font-sans text-[11px] uppercase tracking-wide2 text-ink">{item.title}</h3>
            <p className="max-w-[34ch] text-[13px] leading-relaxed text-muted">{item.copy}</p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

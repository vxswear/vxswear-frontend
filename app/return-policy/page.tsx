import type { Metadata } from 'next'
import { RotateCcw } from 'lucide-react'
import { PageShell, PolicySection } from '@/components/PageShell'

export const metadata: Metadata = {
  title: 'Returns & Exchanges — VXSWEAR',
  description:
    'How to return or exchange a VXSWEAR order: the 7-day window, item condition, refunds and damaged-item claims.',
}

export default function ReturnPolicyPage() {
  return (
    <PageShell
      eyebrow="Client Care"
      title="Returns & Exchanges"
      updated="18 November 2026"
      icon={<RotateCcw className="h-4 w-4" strokeWidth={1.5} />}
    >
      <PolicySection index={1} title="7-day return window">
        <p>
          You may request a return within 7 days of delivery. The count begins on the date the parcel is
          marked delivered by the courier. Returns raised after this window cannot be accepted.
        </p>
        <p>
          To start, file a request through the return form on this site or message us on WhatsApp at
          +92 308 2768726 with your order number.
        </p>
      </PolicySection>

      <PolicySection index={2} title="Condition of returned items">
        <p>
          Returned garments must be unworn, unwashed and unaltered, with all original tags, labels and
          packaging intact. We inspect every return on arrival.
        </p>
        <p>
          Items showing signs of wear, washing, perfume or makeup may be refused, or returned to you at
          your cost.
        </p>
      </PolicySection>

      <PolicySection index={3} title="Size exchanges">
        <p>
          Fit not quite right? One size exchange per order is free of charge, and we ship the replacement
          size at our cost. Customers outside Karachi, Lahore and Islamabad arrange the return courier
          themselves; the replacement is still dispatched free once we receive the item.
        </p>
        <p>
          Exchanges are subject to stock availability. If your size is unavailable, we will offer a
          refund or an alternative item.
        </p>
      </PolicySection>

      <PolicySection index={4} title="Non-returnable items">
        <p>
          For hygiene and integrity reasons, the following cannot be returned or exchanged: sale and
          discounted items, innerwear, altered or tailored garments, and any item returned without its
          original tags. Made-to-order pieces are final sale.
        </p>
      </PolicySection>

      <PolicySection index={5} title="Filing a return">
        <p>
          Contact us through the return form on this site, or on WhatsApp at +92 308 2768726 during our
          working hours, Monday to Saturday, 11:00–19:00 PKT. Please quote your order number.
        </p>
        <p>
          We will confirm your request within one working day and arrange a pickup where a collection
          service is available in your city.
        </p>
      </PolicySection>

      <PolicySection index={6} title="Damaged or wrong items">
        <p>
          If your parcel arrives damaged, defective, or with the wrong item, tell us within 48 hours of
          delivery with photographs of the item and the packaging.
        </p>
        <p>
          Once we have verified the claim, we cover the return cost and send a replacement or a full
          refund — your choice.
        </p>
      </PolicySection>

      <PolicySection index={7} title="Refunds">
        <p>
          Approved refunds are processed within 7 to 10 working days of the returned item passing
          inspection.
        </p>
        <p>
          For orders paid online — by card, wallet or Raast — approved refunds are returned to the
          original payment method or, where that is not possible, to your nominated bank account within
          7 to 10 working days. For Cash on Delivery orders, refunds are issued by bank transfer, for
          which we will ask for your account details.
        </p>
        <p>Delivery charges are non-refundable unless the fault was ours.</p>
        <p>
          VXSWEAR is an online-only store. Our dispatch and operations address is House No L39, Sector
          No 42, Korangi No 3, Karachi. Email vxswear@gmail.com or WhatsApp +92 308 2768726.
        </p>
      </PolicySection>
    </PageShell>
  )
}

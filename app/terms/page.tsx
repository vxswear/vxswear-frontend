import type { Metadata } from 'next'
import { FileText } from 'lucide-react'
import { PageShell, PolicySection } from '@/components/PageShell'

export const metadata: Metadata = {
  title: 'Terms & Conditions — VXSWEAR',
  description:
    'The terms governing purchases from VXSWEAR: contract formation, pricing in PKR, cancellations, delivery, intellectual property and governing law.',
}

export default function TermsPage() {
  return (
    <PageShell
      eyebrow="Legal"
      title="Terms & Conditions"
      updated="18 November 2026"
      icon={<FileText className="h-4 w-4" strokeWidth={1.5} />}
    >
      <PolicySection index={1} title="Formation of contract">
        <p>
          A contract between you and VXSWEAR forms only when we confirm your order by email or SMS. Until
          that confirmation, we may decline or cancel an order.
        </p>
        <p>
          These terms govern every purchase made on vxswear.com and apply alongside our Shipping and
          Returns policies.
        </p>
      </PolicySection>

      <PolicySection index={2} title="Pricing and currency">
        <p>
          All prices are shown in Pakistani Rupees (PKR) and include applicable GST where relevant.
          Prices and promotions may change without notice.
        </p>
        <p>The price confirmed at checkout is the price that applies to your order.</p>
      </PolicySection>

      <PolicySection index={3} title="VXSWEAR Club membership">
        <p>
          The VXSWEAR Club is an optional annual membership priced at Rs. 300. Joining unlocks Club
          pricing on eligible items for twelve months from the date of purchase.
        </p>
        <p>
          The Rs. 300 fee is a one-time annual charge, is non-refundable once the membership is
          activated, and is separate from any order you place. Club pricing is shown alongside the
          regular price on every product page.
        </p>
        <p>
          We may update Club benefits or pricing for future renewal terms. Any change will be
          communicated before it takes effect and will not affect a membership already paid for.
        </p>
      </PolicySection>

      <PolicySection index={4} title="Order cancellations and errors">
        <p>
          We work hard to keep stock and pricing accurate, but errors can occur. If an item is out of
          stock, or was listed at an incorrect price, we may cancel the affected order and refund you in
          full.
        </p>
        <p>We will always tell you promptly, and we never charge you for an order we cannot fulfil.</p>
      </PolicySection>

      <PolicySection index={5} title="Delivery address and details">
        <p>
          You are responsible for providing a correct and complete delivery address and a reachable phone
          number. We and our courier are not liable for failed deliveries caused by incorrect details.
        </p>
        <p>Redelivery to a corrected address may incur an additional charge.</p>
      </PolicySection>

      <PolicySection index={6} title="Products and colour representation">
        <p>
          We photograph our garments as faithfully as we can, but colours can render differently from
          screen to screen. Minor variation in shade, texture and measurement is normal in woven and dyed
          fabrics.
        </p>
        <p>Such minor variation does not constitute a defect.</p>
      </PolicySection>

      <PolicySection index={7} title="Intellectual property">
        <p>
          All designs, prints, photographs, copy and the VXSWEAR name and marks are our property. You may
          not copy, reproduce or use them for commercial purposes without our written permission.
        </p>
      </PolicySection>

      <PolicySection index={8} title="Eligibility and governing law">
        <p>
          You must be at least 18 years old to place an order, or have the consent of a parent or
          guardian. These terms are governed by the laws of Pakistan, and the courts at Karachi have
          exclusive jurisdiction over any dispute.
        </p>
        <p>
          VXSWEAR is an online-only store based in Karachi, Pakistan, delivering nationwide. Our
          dispatch and operations address is House No L39, Sector No 42, Korangi No 3, Karachi.
          Questions about these terms? Email vxswear@gmail.com or message us on WhatsApp at
          +92 308 2768726.
        </p>
      </PolicySection>
    </PageShell>
  )
}

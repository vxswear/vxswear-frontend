import type { Metadata } from 'next'
import { Truck } from 'lucide-react'
import { PageShell, PolicySection } from '@/components/PageShell'

export const metadata: Metadata = {
  title: 'Shipping Policy — VXSWEAR',
  description:
    'Dispatch times, nationwide delivery windows, charges and Cash on Delivery details for VXSWEAR orders across Pakistan.',
}

export default function ShippingPolicyPage() {
  return (
    <PageShell
      eyebrow="Client Care"
      title="Shipping Policy"
      updated="18 November 2026"
      icon={<Truck className="h-4 w-4" strokeWidth={1.5} />}
    >
      <PolicySection index={1} title="Dispatch & processing times">
        <p>
          VXSWEAR is an online-only atelier. Every order is picked, quality-checked and packed at our
          Karachi studio before it leaves us. Orders are dispatched within 24 to 48 hours of being
          placed.
        </p>
        <p>
          Orders placed on a Sunday or public holiday are dispatched within 24 to 48 hours of the next
          working day. During seasonal drops and sale weeks, processing may take up to 24 hours longer.
          You will always receive a dispatch confirmation by SMS and, where available, WhatsApp.
        </p>
      </PolicySection>

      <PolicySection index={2} title="Delivery times across Pakistan">
        <p>
          We ship nationwide through our courier partners, TCS and Leopards. Estimated delivery
          windows run from the moment of dispatch and exclude Sundays and public holidays:
        </p>
        <ul className="space-y-2">
          <li>Karachi — 24 to 48 hours</li>
          <li>Nationwide Pakistan — 3 to 5 working days</li>
          <li>Remote and far-flung areas — up to 5 to 7 working days</li>
        </ul>
        <p>Couriers do not attempt delivery on Sundays.</p>
      </PolicySection>

      <PolicySection index={3} title="Delivery charges">
        <p>
          Delivery is free on every order above Rs. 5,000. Orders below that threshold carry a flat
          delivery charge of Rs. 250 anywhere in Pakistan.
        </p>
        <p>
          The charge is calculated on the merchandise subtotal after any discount and is shown clearly
          at checkout before you confirm your order.
        </p>
      </PolicySection>

      <PolicySection index={4} title="Cash on Delivery and prepaid orders">
        <p>
          Cash on Delivery (COD) is available across Pakistan. The courier collects the full amount in
          cash at your doorstep, so please keep exact change ready. Payment is due on delivery, not on
          dispatch.
        </p>
        <p>
          If you would rather pay online, prepaid orders receive an instant discount of Rs. 150. Online
          payments are processed securely by our payment partners and are never routed through our own
          servers.
        </p>
      </PolicySection>

      <PolicySection index={5} title="Tracking your order">
        <p>
          Once your parcel is handed to the courier we send a tracking ID to the mobile number used at
          checkout, by SMS and where available WhatsApp. You can follow the parcel on the courier&rsquo;s
          website, or enter your order number and phone number on our Track Order page for a live status.
        </p>
      </PolicySection>

      <PolicySection index={6} title="Failed delivery attempts">
        <p>
          The courier will attempt delivery up to three times. Please keep your phone reachable — the
          rider will call before arriving. If all three attempts fail, or if a COD parcel is refused or
          left unclaimed, the parcel is returned to us.
        </p>
        <p>
          Repeated refusals or unclaimed COD parcels may lead us to require prepayment on future orders.
        </p>
      </PolicySection>

      <PolicySection index={7} title="Deliverable addresses">
        <p>
          We deliver to street addresses only and cannot deliver to PO boxes. Please provide a complete
          address — house or flat number, street, area and an accurate landmark — along with a working
          phone number.
        </p>
        <p>
          Redelivery to a corrected address may incur an additional courier charge. If you need to change
          an address, message us on WhatsApp at +92 308 2768726 as soon as possible.
        </p>
        <p>
          VXSWEAR is an online-only store. Our dispatch and operations address is House No L39, Sector
          No 42, Korangi No 3, Karachi. Email vxswear@gmail.com or WhatsApp +92 308 2768726.
        </p>
      </PolicySection>
    </PageShell>
  )
}

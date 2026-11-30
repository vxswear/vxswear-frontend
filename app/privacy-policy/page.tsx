import type { Metadata } from 'next'
import { ShieldCheck } from 'lucide-react'
import { PageShell, PolicySection } from '@/components/PageShell'

export const metadata: Metadata = {
  title: 'Privacy Policy — VXSWEAR',
  description:
    'How VXSWEAR collects, uses and protects your personal data, our use of cookies and your rights under Pakistan’s data protection framework.',
}

export default function PrivacyPolicyPage() {
  return (
    <PageShell
      eyebrow="Legal"
      title="Privacy Policy"
      updated="18 November 2026"
      icon={<ShieldCheck className="h-4 w-4" strokeWidth={1.5} />}
    >
      <PolicySection index={1} title="What we collect">
        <p>
          We collect the information you give us when you place an order or contact us: your name, mobile
          number, city, delivery address, email address and order history.
        </p>
        <p>We do not collect more than we need to fulfil your order and support you afterwards.</p>
      </PolicySection>

      <PolicySection index={2} title="How we use your information">
        <p>
          Your details are used to process and deliver your order, provide customer care, handle returns
          and exchanges, prevent fraud, and — only with your consent — to send you updates about new
          drops.
        </p>
        <p>We do not sell your personal data to anyone, ever.</p>
      </PolicySection>

      <PolicySection index={3} title="Payment information">
        <p>
          Online payments are processed by our payment partners, PayFast and Safepay. Card and wallet
          details are entered on their secure infrastructure.
        </p>
        <p>
          VXSWEAR never receives or stores your full payment credentials on our servers. For Cash on
          Delivery orders, no payment details are collected at all.
        </p>
      </PolicySection>

      <PolicySection index={4} title="Cookies">
        <p>
          We use cookies for essential functions — such as keeping your cart intact between visits — and
          for anonymous analytics that help us understand how the store is used.
        </p>
        <p>
          You can clear or block cookies in your browser, though some parts of the store, notably the
          cart, may then stop working.
        </p>
      </PolicySection>

      <PolicySection index={5} title="Who we share with">
        <p>
          We share only what is necessary with the parties who help us serve you: the courier, which
          receives your name, address and phone number to deliver your parcel, and the payment processor,
          which receives what it needs to take payment.
        </p>
        <p>We do not share your data with advertisers or unrelated third parties.</p>
      </PolicySection>

      <PolicySection index={6} title="How long we keep it">
        <p>
          We retain order and customer records for three years, as required for accounting, warranty and
          dispute purposes. After that period, records are deleted or anonymised.
        </p>
        <p>
          You may ask us to delete your data sooner, subject to any legal obligation to keep it.
        </p>
      </PolicySection>

      <PolicySection index={7} title="Your rights and how to contact us">
        <p>
          Consistent with Pakistan&rsquo;s data protection framework (PDPB), you may request access to the
          personal data we hold about you, ask us to correct it, or request its deletion. Write to
          vxswear@gmail.com and we will respond within 30 days.
        </p>
        <p>
          VXSWEAR is an online-only store based in Karachi, Pakistan, delivering nationwide. Our
          operations address is: Online-Only Store — Based in Karachi, Pakistan (Nationwide Delivery).
          You can reach our team on WhatsApp or phone at +92 308 2768726, Monday to Saturday,
          11:00–19:00 PKT.
        </p>
      </PolicySection>
    </PageShell>
  )
}

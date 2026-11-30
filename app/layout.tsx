import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, Jost } from 'next/font/google'
import './globals.css'
import Preloader from '@/components/Preloader'
import SmoothScroll from '@/components/SmoothScroll'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import CartDrawer from '@/components/CartDrawer'
import { CartProvider } from '@/components/providers/CartProvider'
import { AuthProvider } from '@/components/providers/AuthProvider'

/**
 * Typography hierarchy — Brunello Cucinelli DNA.
 *  · Cormorant Garamond — primary display & editorial serif (light/regular).
 *  · Jost — secondary UI/navigation sans for metadata, labels and CTAs.
 */
const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
})

const jost = Jost({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  variable: '--font-jost',
  display: 'swap',
})

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://vxswear.com'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'VXSWEAR — Timeless Form, Modern Craft',
    template: '%s · VXSWEAR',
  },
  description:
    'VXSWEAR is a Pakistani luxury-streetwear house with two curated lines — Heritage tailoring and Contemporary streetwear — unified under quiet luxury. Complimentary delivery above Rs. 5,000, COD nationwide.',
  keywords: [
    'VXSWEAR',
    'Pakistani streetwear',
    'luxury streetwear Pakistan',
    'linen shirts Karachi',
    'heavyweight hoodie Pakistan',
    'quiet luxury Pakistan',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'VXSWEAR — Timeless Form, Modern Craft',
    description:
      'Two curated lines, one house. Heritage tailoring and Contemporary streetwear. Shipped across Pakistan.',
    type: 'website',
    url: SITE_URL,
    siteName: 'VXSWEAR',
    locale: 'en_PK',
  },
}

export const viewport: Viewport = {
  themeColor: '#FFFFFF',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jost.variable}`}>
      <body className="font-sans antialiased">
        <AuthProvider>
          <CartProvider>
            <Preloader />
            <SmoothScroll />
            <Navbar />
            <main>{children}</main>
            <Footer />
            <CartDrawer />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  )
}

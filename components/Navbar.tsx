'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, Package, Search, ShoppingBag, User, X } from 'lucide-react'
import { useCart } from './providers/CartProvider'
import { useAuth } from './providers/AuthProvider'
import { useSiteContent } from '@/lib/useSiteContent'
import { cn } from '@/lib/utils'

const LINKS = [
  { label: 'Collections', href: '/shop' },
  { label: 'Heritage', href: '/shop?collection=heritage' },
  { label: 'Contemporary', href: '/shop?collection=contemporary' },
  { label: 'Club', href: '/membership' },
]

const ICON_STROKE = 1.25

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { count, openDrawer } = useCart()
  const { user } = useAuth()
  const { header, footer } = useSiteContent()
  const pathname = usePathname()
  // The console is an admin surface — keep the customer bag out of it.
  const onAdmin = pathname.startsWith('/admin')

  useEffect(() => setMenuOpen(false), [pathname])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-[90]">
        {/* Always-opaque white bar so the wordmark and links stay legible. */}
        <div className="border-b border-[#E5E5E5] bg-[#FFFFFF]/95 text-[#111111] backdrop-blur-sm">
          {/* Announcement strip — hidden unless /admin sets one */}
          {header.announcement ? (
            <div className="border-b border-line/60 bg-black">
              <p className="shell py-2 text-center font-sans text-[10px] uppercase tracking-wide2 text-canvas">
                {header.announcement}
              </p>
            </div>
          ) : null}

          <nav className="shell flex h-[var(--nav-h)] items-center justify-between gap-6">
            {/* Left — collection navigation */}
            <ul className="hidden flex-1 items-center gap-8 lg:flex">
              {LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="link-line font-sans text-[11px] uppercase tracking-wide2 text-ink/85 transition-colors duration-500 hover:text-ink"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Right cluster on mobile so the wordmark can centre */}
            <button
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="-ml-2 grid h-10 w-10 place-items-center text-ink lg:hidden"
            >
              <Menu size={20} strokeWidth={ICON_STROKE} />
            </button>

            {/* Center — serif wordmark */}
            <Link
              href="/"
              className="group absolute left-1/2 -translate-x-1/2 lg:static lg:translate-x-0"
            >
              <span className="wordmark text-[22px] uppercase text-ink transition-opacity duration-500 group-hover:opacity-60 sm:text-[27px]">
                {header.wordmark}
              </span>
            </Link>

            {/* Right — thin utility icons */}
            <div className="flex flex-1 items-center justify-end gap-1 sm:gap-2">
              <Link
                href="/shop"
                aria-label="Search the collection"
                className="hidden h-10 w-10 place-items-center text-ink transition-colors duration-500 hover:text-bronze sm:grid"
              >
                <Search size={18} strokeWidth={ICON_STROKE} />
              </Link>

              <Link
                href={user ? '/account' : '/auth/login'}
                aria-label={user ? 'Your account' : 'Sign in'}
                className="hidden h-10 w-10 place-items-center text-ink transition-colors duration-500 hover:text-bronze sm:grid"
              >
                <User size={18} strokeWidth={ICON_STROKE} />
              </Link>

              <Link
                href="/track-order"
                aria-label="Track your order"
                className="hidden h-10 w-10 place-items-center text-ink transition-colors duration-500 hover:text-bronze md:grid"
              >
                <Package size={18} strokeWidth={ICON_STROKE} />
              </Link>

              <button
                onClick={openDrawer}
                aria-label={`Open bag, ${count} item${count === 1 ? '' : 's'}`}
                className={cn(
                  'relative h-10 w-10 place-items-center text-ink transition-colors duration-500 hover:text-bronze',
                  onAdmin ? 'hidden' : 'grid',
                )}
              >
                <ShoppingBag size={19} strokeWidth={ICON_STROKE} />
                <AnimatePresence>
                  {count > 0 && (
                    <motion.span
                      key={count}
                      initial={{ scale: 0.4, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.4, opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 520, damping: 26 }}
                      className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-bronze px-1 font-sans text-[9px] font-medium text-canvas"
                    >
                      {count}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[110] bg-canvas lg:hidden"
          >
            <div className="shell flex h-[var(--nav-h)] items-center justify-between">
              <span className="wordmark text-[22px] uppercase">{header.wordmark}</span>
              <button
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="grid h-10 w-10 place-items-center text-ink"
              >
                <X size={20} strokeWidth={ICON_STROKE} />
              </button>
            </div>

            <div className="shell flex flex-col gap-8 pt-10">
              <ul className="flex flex-col">
                {LINKS.map((link, i) => (
                  <motion.li
                    key={link.href}
                    initial={{ opacity: 0, y: 28 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.06 * i, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    className="border-b border-line"
                  >
                    <Link
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      className="display block py-5 text-4xl text-ink sm:text-5xl"
                    >
                      {link.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>

              <div className="flex flex-col gap-4 font-sans text-[11px] uppercase tracking-wide2 text-muted">
                <Link href={user ? '/account' : '/auth/login'} onClick={() => setMenuOpen(false)}>
                  {user ? 'My Account' : 'Sign In'}
                </Link>
                <Link href="/track-order" onClick={() => setMenuOpen(false)}>
                  Track Order
                </Link>
                <Link href="/membership" onClick={() => setMenuOpen(false)}>
                  Join the Club
                </Link>
              </div>

              <div className="flex flex-col gap-2 border-t border-line pt-6 font-sans text-[11px] tracking-[0.12em] text-muted">
                {header.subtitle ? <span className="text-ink/80">{header.subtitle}</span> : null}
                <span>{footer.email}</span>
                <span>{footer.whatsapp}</span>
                <span>Karachi · Lahore · Islamabad</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

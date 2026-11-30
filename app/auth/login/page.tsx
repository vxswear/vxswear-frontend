'use client'

import { useEffect, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, LoaderCircle } from 'lucide-react'
import { useAuth } from '@/components/providers/AuthProvider'
import { storedSession } from '@/lib/api'

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Deliberately generic — never reveals whether an email exists. */
const GENERIC_ERROR = 'Invalid email or password.'

export default function LoginPage() {
  const router = useRouter()
  const { signIn, user, ready } = useAuth()
  const reduce = useReducedMotion()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [touched, setTouched] = useState({ email: false, password: false })
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  // Already authenticated? Never show the sign-in form again — send admins to
  // the console and customers to their account.
  useEffect(() => {
    if (!ready) return
    if (storedSession()?.user?.role === 'admin') router.replace('/admin')
    else if (user) router.replace('/account')
  }, [ready, user, router])

  const fieldErrors = {
    email: !email.trim()
      ? 'Enter your email address.'
      : !EMAIL_RE.test(email.trim())
        ? 'Enter a valid email address.'
        : '',
    password: !password ? 'Enter your password.' : '',
  }

  function showError(key: keyof typeof fieldErrors) {
    return touched[key] || submitted ? fieldErrors[key] : ''
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    setError('')
    if (Object.values(fieldErrors).some(Boolean)) return

    setSubmitting(true)
    try {
      const next = await signIn(email.trim(), password)
      router.replace(next.role === 'admin' ? '/admin' : '/account')
    } catch {
      setError(GENERIC_ERROR)
      setSubmitting(false)
    }
  }

  return (
    <main className="bg-canvas text-ink">
      <div className="flex min-h-screen items-center justify-center px-6 pb-28 pt-32">
        <motion.div
          initial={reduce ? (false as const) : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE }}
          className="w-full max-w-[440px] border border-line px-7 py-12 sm:px-11 sm:py-14"
        >
          <p className="eyebrow">Account</p>
          <h1 className="display mt-5 text-4xl text-ink sm:text-5xl">Sign In</h1>
          <p className="mt-5 text-[15px] leading-[1.8] text-muted">
            Welcome back. Sign in to reach your Club prices, orders and details.
          </p>

          <form onSubmit={onSubmit} noValidate className="mt-10 grid gap-7">
            <label className="block">
              <span className="label">Email</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
                autoComplete="email"
                spellCheck={false}
                placeholder="you@vxswear.com"
                aria-invalid={Boolean(showError('email'))}
                className="field"
              />
              {showError('email') ? (
                <span className="mt-2 block font-sans text-[11px] tracking-[0.04em] text-bronze">
                  {showError('email')}
                </span>
              ) : null}
            </label>

            <label className="block">
              <span className="label">Password</span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
                autoComplete="current-password"
                placeholder="••••••••"
                aria-invalid={Boolean(showError('password'))}
                className="field"
              />
              {showError('password') ? (
                <span className="mt-2 block font-sans text-[11px] tracking-[0.04em] text-bronze">
                  {showError('password')}
                </span>
              ) : null}
            </label>

            {error ? (
              <p
                role="alert"
                className="border border-line px-5 py-4 font-sans text-[11px] uppercase tracking-wide2 text-bronze"
              >
                {error}
              </p>
            ) : null}

            <button type="submit" disabled={submitting} className="btn-solid mt-2 w-full justify-center">
              {submitting ? (
                <LoaderCircle className="h-4 w-4 animate-spin" strokeWidth={1.8} />
              ) : (
                <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
              )}
              {submitting ? 'Signing in' : 'Sign In'}
            </button>
          </form>

          <div className="mt-9 flex flex-col gap-3 border-t border-line pt-7 font-sans text-[11px] uppercase tracking-wide2 text-muted">
            <span>
              New here?{' '}
              <Link href="/auth/register" className="link-line text-ink">
                Create an account
              </Link>
            </span>
            <Link href="/shop" className="link-line self-start text-muted">
              Continue browsing the collection
            </Link>
          </div>
        </motion.div>
      </div>
    </main>
  )
}

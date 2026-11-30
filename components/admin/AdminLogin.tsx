'use client'

import { useState, type FormEvent } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { CircleAlert, LoaderCircle } from 'lucide-react'
import { adminLogin, type AdminSession } from '@/lib/api'

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1]

/**
 * Full-height sign-in gate. Renders before any dashboard data is fetched —
 * `storedSession()` is read by the parent, and only a successful login here
 * unlocks the console.
 */
export default function AdminLogin({ onSuccess }: { onSuccess: (session: AdminSession) => void }) {
  const reduced = useReducedMotion()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    if (!email.trim() || !password) {
      setError('Enter both your email and password.')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      const session = await adminLogin(email.trim(), password)
      onSuccess(session)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed. Try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const rise = (delay: number) => ({
    initial: reduced ? (false as const) : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, ease: EASE, delay: reduced ? 0 : delay },
  })

  return (
    <section className="relative flex min-h-[80vh] items-center overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-line/10" />
      <div className="shell grid w-full gap-14 py-28 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-24">
        <motion.div {...rise(0)}>
          <p className="eyebrow">VXSWEAR Console</p>
          <h1 className="wordmark mt-6 text-[clamp(3rem,12vw,8rem)] text-ink">VXSWEAR</h1>
          <p className="mt-8 max-w-[46ch] text-[15px] leading-relaxed text-muted">
            Operations console for orders, inventory and revenue. Sign in with your VXSWEAR staff
            credentials to manage the catalog and fulfilment.
          </p>
          <p className="mt-6 max-w-[46ch] border-t border-line/15 pt-6 font-sans text-[10px] uppercase leading-relaxed tracking-[0.2em] text-muted">
            Sessions are JWT-based — credentials are verified server-side against the Express API
            and stored in an httpOnly cookie.
          </p>
        </motion.div>

        <motion.form
          {...rise(0.08)}
          onSubmit={onSubmit}
          noValidate
          className="border border-line/15 bg-surface/40 p-7 sm:p-9"
        >
          <p className="eyebrow">Sign in</p>

          <label className="mt-8 block">
            <span className="label">Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@vxswear.pk"
              autoComplete="username"
              spellCheck={false}
              className="field"
            />
          </label>

          <label className="mt-6 block">
            <span className="label">Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              className="field"
            />
          </label>

          {error ? (
            <p
              role="alert"
              className="mt-6 flex items-start gap-3 border border-line/20 px-4 py-3 font-sans text-[11px] uppercase tracking-[0.14em] text-accent"
            >
              <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} />
              <span>{error}</span>
            </p>
          ) : null}

          <button type="submit" disabled={submitting} className="btn-solid mt-8 w-full">
            {submitting ? (
              <>
                <LoaderCircle className="h-4 w-4 animate-spin" strokeWidth={1.6} />
                Verifying
              </>
            ) : (
              'Enter console'
            )}
          </button>
        </motion.form>
      </div>
    </section>
  )
}

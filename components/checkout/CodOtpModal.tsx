'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ShieldCheck, X } from 'lucide-react'
import { lockScroll } from '@/lib/scroll'

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]
const LENGTH = 4
const RESEND_SECONDS = 30

export interface CodOtpModalProps {
  open: boolean
  onClose: () => void
  /** Formatted phone the (future) code would be sent to. */
  phone?: string
}

/**
 * PLACEHOLDER WhatsApp OTP modal for Cash on Delivery.
 *
 * There is no real verification behind this — the copy says so, "Verify" only
 * reveals a notice, and it can never block order placement ("Continue without
 * verifying" always closes it). It exists to prototype the interaction:
 * focus-trapped, Escape/backdrop dismissible, scroll-locked while open.
 */
export function CodOtpModal({ open, onClose, phone }: CodOtpModalProps) {
  const reduced = useReducedMotion()
  const panelRef = useRef<HTMLDivElement>(null)
  const inputs = useRef<Array<HTMLInputElement | null>>([])
  const [digits, setDigits] = useState<string[]>(Array(LENGTH).fill(''))
  const [seconds, setSeconds] = useState(RESEND_SECONDS)
  const [notice, setNotice] = useState('')
  const titleId = useId()
  const descId = useId()

  // Scroll lock while open
  useEffect(() => {
    lockScroll(open)
    return () => lockScroll(false)
  }, [open])

  // Reset + autofocus on open
  useEffect(() => {
    if (!open) return
    setDigits(Array(LENGTH).fill(''))
    setNotice('')
    setSeconds(RESEND_SECONDS)
    const t = window.setTimeout(() => inputs.current[0]?.focus(), 60)
    return () => window.clearTimeout(t)
  }, [open])

  // Resend countdown
  useEffect(() => {
    if (!open || seconds <= 0) return
    const t = window.setInterval(() => setSeconds((s) => (s <= 1 ? 0 : s - 1)), 1000)
    return () => window.clearInterval(t)
  }, [open, seconds])

  // Escape-to-close + focus trap
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
        return
      }
      if (event.key !== 'Tab') return
      const panel = panelRef.current
      if (!panel) return
      const focusable = panel.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      )
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  function fillFrom(index: number, text: string) {
    const clean = text.replace(/\D/g, '')
    if (!clean) return
    setDigits((prev) => {
      const next = [...prev]
      clean
        .slice(0, LENGTH - index)
        .split('')
        .forEach((char, offset) => {
          next[index + offset] = char
        })
      return next
    })
    inputs.current[Math.min(index + clean.length, LENGTH - 1)]?.focus()
  }

  function writeDigit(index: number, raw: string) {
    const clean = raw.replace(/\D/g, '').slice(-1)
    setDigits((prev) => {
      const next = [...prev]
      next[index] = clean
      return next
    })
    if (clean && index < LENGTH - 1) inputs.current[index + 1]?.focus()
  }

  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.div
            key="otp-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[120] bg-ink/40 backdrop-blur-[2px]"
          />

          <div
            className="fixed inset-0 z-[122] flex items-center justify-center p-4"
            onClick={(event) => {
              if (event.target === event.currentTarget) onClose()
            }}
          >
            <motion.div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              aria-describedby={descId}
              initial={reduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.45, ease: EASE }}
              className="relative w-full max-w-[440px] border border-line bg-canvas p-7 sm:p-8"
            >
              <button
                type="button"
                onClick={onClose}
                aria-label="Close verification"
                className="absolute right-4 top-4 grid h-9 w-9 place-items-center border border-line text-muted transition-colors duration-500 ease-vxs hover:bg-ink hover:text-canvas"
              >
                <X size={16} strokeWidth={1.5} />
              </button>

              <p className="eyebrow flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 text-bronze" strokeWidth={1.5} />
                WhatsApp Verification · Placeholder
              </p>

              <h2
                id={titleId}
                className="display mt-4 text-3xl uppercase tracking-[-0.02em] text-ink"
              >
                Verify on WhatsApp
              </h2>

              <p id={descId} className="mt-4 text-sm leading-relaxed text-muted">
                WhatsApp OTP verification is launching soon. Your order can be placed without it —
                we&apos;ll confirm your delivery on a quick call or WhatsApp message.
              </p>

              {phone ? (
                <p className="mt-4 font-sans text-[10px] uppercase tracking-wide2 text-muted">
                  Code would go to {phone}
                </p>
              ) : null}

              <div className="mt-6 flex items-center gap-2 sm:gap-3">
                {digits.map((digit, i) => (
                  <input
                    key={i}
                    ref={(el) => {
                      inputs.current[i] = el
                    }}
                    value={digit}
                    onChange={(event) => writeDigit(i, event.target.value)}
                    onPaste={(event) => {
                      const text = event.clipboardData.getData('text')
                      if (text.replace(/\D/g, '').length > 1) {
                        event.preventDefault()
                        fillFrom(i, text)
                      }
                    }}
                    onFocus={(event) => event.currentTarget.select()}
                    onKeyDown={(event) => {
                      if (event.key === 'Backspace' && !digits[i] && i > 0) {
                        inputs.current[i - 1]?.focus()
                      }
                    }}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={1}
                    aria-label={`Verification digit ${i + 1}`}
                    className="h-12 w-full min-w-0 border border-line bg-transparent text-center font-sans text-lg text-ink outline-none transition-colors duration-500 focus:border-ink"
                  />
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between font-sans text-[10px] uppercase tracking-wide2 text-muted">
                <span>
                  {seconds > 0
                    ? `Resend code in 0:${String(seconds).padStart(2, '0')}`
                    : 'Didn\u2019t get a code?'}
                </span>
                <button
                  type="button"
                  disabled={seconds > 0}
                  onClick={() => setSeconds(RESEND_SECONDS)}
                  className="transition-colors duration-500 hover:text-bronze disabled:pointer-events-none disabled:opacity-40"
                >
                  Resend
                </button>
              </div>

              {notice ? (
                <p role="status" className="mt-5 border border-line px-4 py-3 text-xs leading-relaxed text-ink">
                  {notice}
                </p>
              ) : null}

              <div className="mt-7 flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setNotice(
                      'Verification isn\u2019t live yet — no code was sent. You can continue without verifying; your order will still be placed.',
                    )
                  }
                  className="btn-solid w-full justify-center"
                >
                  Verify
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="btn-outline w-full justify-center"
                >
                  Continue without verifying
                </button>
              </div>
            </motion.div>
          </div>
        </>
      ) : null}
    </AnimatePresence>
  )
}

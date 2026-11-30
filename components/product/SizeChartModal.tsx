'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Ruler, X } from 'lucide-react'
import { lockScroll } from '@/lib/scroll'
import { cn } from '@/lib/utils'
import type { Category } from '@/lib/types'

type Row = { label: string; values: [number, number, number, number] }
type Chart = { note: string; rows: Row[] }

/** Measurements are stored in inches and converted on the fly. */
const CHARTS: Record<'tops' | 'bottoms', Chart> = {
  tops: {
    note: 'Garment measurements, measured flat. Allow 1" of ease for a regular fit, 2–3" for the oversized cuts.',
    rows: [
      { label: 'Chest (pit to pit)', values: [20, 21.5, 23, 24.5] },
      { label: 'Body length', values: [27, 28, 29, 30] },
      { label: 'Shoulder', values: [17, 18, 19, 20] },
      { label: 'Sleeve length', values: [8.5, 9, 9.5, 10] },
    ],
  },
  bottoms: {
    note: 'Waist is measured relaxed. Cargos and pleated trousers have 1.5" of give at the waistband.',
    rows: [
      { label: 'Waist (relaxed)', values: [30, 32, 34, 36] },
      { label: 'Hip', values: [38, 40, 42, 44] },
      { label: 'Inseam', values: [29, 30, 30.5, 31] },
      { label: 'Leg opening', values: [13.5, 14.5, 15.5, 16.5] },
    ],
  },
}

const BOTTOMS: Category[] = ['trousers', 'cargos']

export default function SizeChartModal({
  open,
  onClose,
  category,
  fit,
}: {
  open: boolean
  onClose: () => void
  category: Category
  fit: string
}) {
  const [unit, setUnit] = useState<'in' | 'cm'>('in')
  const chart = BOTTOMS.includes(category) ? CHARTS.bottoms : CHARTS.tops

  useEffect(() => {
    lockScroll(open)
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const format = (inches: number) =>
    unit === 'in' ? `${inches}"` : `${+(inches * 2.54).toFixed(1)} cm`

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
            className="fixed inset-0 z-[116] bg-ink/70 backdrop-blur-[2px]"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Size chart"
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            data-lenis-prevent
            className="glass fixed inset-x-4 top-1/2 z-[118] mx-auto max-h-[86vh] w-auto max-w-2xl -translate-y-1/2 overflow-y-auto overscroll-contain border border-line p-6 sm:p-9 lg:inset-x-0"
          >
            <div className="flex items-start justify-between gap-6">
              <div>
                <p className="eyebrow">Size chart</p>
                <h2 className="display mt-3 text-3xl text-ink sm:text-4xl">Find your fit</h2>
                <p className="mt-3 font-sans text-[10px] uppercase tracking-wide2 text-muted">
                  {fit} · {BOTTOMS.includes(category) ? 'Lower body' : 'Upper body'}
                </p>
              </div>
              <button
                onClick={onClose}
                aria-label="Close size chart"
                className="grid h-9 w-9 shrink-0 place-items-center border border-line text-ink transition-colors duration-700 hover:bg-ink hover:text-canvas"
              >
                <X size={16} strokeWidth={1.6} />
              </button>
            </div>

            <div className="mt-6 flex items-center gap-1 border border-line p-1">
              {(['in', 'cm'] as const).map((option) => (
                <button
                  key={option}
                  onClick={() => setUnit(option)}
                  className={cn(
                    'relative flex-1 px-4 py-2 font-sans text-[10px] uppercase tracking-wide2 transition-colors duration-700',
                    unit === option ? 'text-canvas' : 'text-muted hover:text-ink',
                  )}
                >
                  {unit === option && (
                    <motion.span
                      layoutId="size-unit"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 -z-10 bg-ink"
                    />
                  )}
                  {option === 'in' ? 'Inches' : 'Centimetres'}
                </button>
              ))}
            </div>

            <div className="mt-7 overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-line">
                    <th className="py-3 pr-4 font-sans text-[9px] uppercase tracking-wide2 text-muted">
                      Measurement
                    </th>
                    {(['S', 'M', 'L', 'XL'] as const).map((size) => (
                      <th
                        key={size}
                        className="py-3 pl-4 font-sans text-[10px] uppercase tracking-wide2 text-ink"
                      >
                        {size}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {chart.rows.map((row) => (
                    <tr key={row.label} className="border-b border-line/70">
                      <td className="py-3 pr-4 text-[13px] text-muted">{row.label}</td>
                      {row.values.map((value, i) => (
                        <td key={i} className="py-3 pl-4 font-sans text-[12px] text-ink">
                          {format(value)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 flex items-start gap-3 border-t border-line pt-5">
              <Ruler size={16} strokeWidth={1.6} className="mt-0.5 shrink-0 text-bronze" />
              <p className="text-[13px] leading-relaxed text-muted">{chart.note}</p>
            </div>
            <p className="mt-4 text-[13px] leading-relaxed text-muted">
              Between two sizes? Take the larger one for the Contemporary cuts, the smaller for
              Heritage tailoring. Unsure — message us on WhatsApp with your height and weight and we
              will confirm before you pay.
            </p>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

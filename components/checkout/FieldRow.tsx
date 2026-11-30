'use client'

import type { ReactNode } from 'react'

export interface FieldRowProps {
  htmlFor?: string
  label: string
  /** Quiet helper shown when there is no error. */
  hint?: string
  error?: string
  required?: boolean
  children: ReactNode
}

/**
 * A single checkout field: mono micro-label, the control itself, then either an
 * inline validation message (announced via role="alert") or a helper line.
 * Purely presentational — validation state is owned by the page.
 */
export function FieldRow({ htmlFor, label, hint, error, required = false, children }: FieldRowProps) {
  return (
    <div>
      <label htmlFor={htmlFor} className="label flex items-center gap-2">
        <span>{label}</span>
        {required ? (
          <span aria-hidden="true" className="text-bronze">
            *
          </span>
        ) : null}
      </label>

      {children}

      {error ? (
        <p role="alert" className="mt-2 font-sans text-[10px] uppercase tracking-wide2 text-ink">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-2 text-xs leading-relaxed text-muted">{hint}</p>
      ) : null}
    </div>
  )
}

'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { CircleAlert, ImagePlus, LoaderCircle, X } from 'lucide-react'
import { getSiteContent, saveSiteContent, uploadImages } from '@/lib/api'
import { primeSiteContent } from '@/lib/useSiteContent'
import { cn } from '@/lib/utils'
import type { SiteContent } from '@/lib/types'

/** The two showcase banners that live under `collections` in Site Content. */
type LineKey = 'heritage' | 'contemporary'

/** Sub-tab ids — each maps to one group of storefront fields. */
type SectionId = 'header' | 'hero' | 'collections' | 'story' | 'club' | 'footer'

/** Grouped navigation so a manager edits one area of the site at a time. */
const SECTIONS: { id: SectionId; label: string; hint: string }[] = [
  {
    id: 'header',
    label: 'Announcement & Header',
    hint: 'The top announcement bar, brand wordmark and subtitle.',
  },
  {
    id: 'hero',
    label: 'Hero & Banner',
    hint: 'The full-bleed opening statement on the homepage.',
  },
  {
    id: 'collections',
    label: 'Collections / Lookbook',
    hint: 'Heritage & Contemporary showcase banners, plus the lookbook chapter.',
  },
  {
    id: 'story',
    label: 'Brand Story & Manifesto',
    hint: 'The house philosophy section beneath the hero.',
  },
  { id: 'club', label: 'Club & Promo', hint: 'The VXSWEAR Club membership band.' },
  {
    id: 'footer',
    label: 'Footer & Contact',
    hint: 'Brand bio, newsletter copy and contact details shown site-wide.',
  },
]

/**
 * CMS tab — every non-product string on the storefront. Editing here writes to
 * `PUT /api/v1/admin/site-content`; the storefront reads it back on load.
 */
export default function SiteContentPanel() {
  const [form, setForm] = useState<SiteContent | null>(null)
  const [baseline, setBaseline] = useState('')
  const [active, setActive] = useState<SectionId>('header')
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    getSiteContent().then((content) => {
      if (!alive) return
      setForm(content)
      setBaseline(JSON.stringify(content))
    })
    return () => {
      alive = false
    }
  }, [])

  if (!form) {
    return (
      <div className="flex min-h-[30vh] items-center justify-center">
        <span className="flex items-center gap-3 font-sans text-[11px] uppercase tracking-[0.3em] text-muted">
          <LoaderCircle className="h-4 w-4 animate-spin" strokeWidth={1.6} />
          Loading site content
        </span>
      </div>
    )
  }

  function setField<S extends keyof SiteContent>(
    section: S,
    key: keyof SiteContent[S],
    value: string,
  ) {
    setForm((current) =>
      current
        ? ({ ...current, [section]: { ...current[section], [key]: value } } as SiteContent)
        : current,
    )
  }

  function setCollection(line: LineKey, key: 'title' | 'description' | 'image', value: string) {
    setForm((current) =>
      current
        ? {
            ...current,
            collections: {
              ...current.collections,
              [line]: { ...current.collections[line], [key]: value },
            },
          }
        : current,
    )
  }

  async function onSave() {
    if (saving) return
    setSaving(true)
    setStatus(null)
    setError(null)
    try {
      const saved = await saveSiteContent(form as SiteContent)
      setForm(saved)
      setBaseline(JSON.stringify(saved))
      primeSiteContent(saved)
      setStatus('Saved — the storefront now renders these values.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the changes.')
    } finally {
      setSaving(false)
    }
  }

  const { header, hero, philosophy, collections, lookbook, club, footer } = form
  const dirty = JSON.stringify(form) !== baseline
  const current = SECTIONS.find((section) => section.id === active) ?? SECTIONS[0]

  return (
    <div className="pb-10">
      <div>
        <p className="eyebrow">Site content</p>
        <p className="mt-2 font-display text-2xl uppercase tracking-tight text-ink">
          Every word on the storefront
        </p>
        <p className="mt-2 max-w-[70ch] font-sans text-[10px] uppercase tracking-[0.16em] text-muted/80">
          Pick a section below — blank fields fall back to the house defaults. Product imagery and
          prices stay in the Products tab.
        </p>
      </div>

      {status ? (
        <p className="mt-6 inline-flex border border-line/20 px-4 py-2 font-sans text-[10px] uppercase tracking-[0.18em] text-accent">
          {status}
        </p>
      ) : null}
      {error ? (
        <p className="mt-6 flex items-start gap-3 border border-line/20 px-4 py-3 font-sans text-[10px] uppercase tracking-[0.14em] text-accent">
          <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={1.6} />
          <span>{error}</span>
        </p>
      ) : null}

      {/* Section switcher — horizontal pill bar on mobile, wrapped tab bar on desktop. */}
      <nav className="mt-8 flex gap-2 overflow-x-auto pb-1 md:flex-wrap">
        {SECTIONS.map((section) => (
          <button
            key={section.id}
            type="button"
            onClick={() => setActive(section.id)}
            className={cn(
              'shrink-0 whitespace-nowrap',
              active === section.id ? 'btn-solid' : 'btn-outline',
            )}
          >
            {section.label}
          </button>
        ))}
      </nav>

      <div className="mt-6">
        <Card title={current.label} hint={current.hint}>
          {active === 'header' ? (
            <>
              <TextField
                label="Announcement bar"
                value={header.announcement}
                onChange={(v) => setField('header', 'announcement', v)}
                placeholder="Leave empty to hide the top bar"
              />
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <TextField
                  label="Wordmark"
                  value={header.wordmark}
                  onChange={(v) => setField('header', 'wordmark', v)}
                />
                <TextField
                  label="Subtitle"
                  value={header.subtitle}
                  onChange={(v) => setField('header', 'subtitle', v)}
                />
              </div>
            </>
          ) : null}

          {active === 'hero' ? (
            <>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <TextField
                  label="Eyebrow"
                  value={hero.eyebrow}
                  onChange={(v) => setField('hero', 'eyebrow', v)}
                />
                <TextField
                  label="CTA label"
                  value={hero.ctaLabel}
                  onChange={(v) => setField('hero', 'ctaLabel', v)}
                />
              </div>
              <TextField
                label="CTA link"
                value={hero.ctaHref}
                onChange={(v) => setField('hero', 'ctaHref', v)}
                placeholder="/shop"
              />
              <AreaField
                label="Headline"
                value={hero.headline}
                onChange={(v) => setField('hero', 'headline', v)}
                rows={2}
                hint="One line per row — each becomes its own animated line."
              />
              <AreaField
                label="Italic subtitle"
                value={hero.subtitle}
                onChange={(v) => setField('hero', 'subtitle', v)}
                rows={3}
              />
              <ImageField
                label="Hero image"
                value={hero.image}
                onChange={(v) => setField('hero', 'image', v)}
                hint="Falls back to the newest catalogue photograph when empty."
              />
            </>
          ) : null}

          {active === 'collections' ? (
            <>
              {(['heritage', 'contemporary'] as LineKey[]).map((line) => (
                <div key={line} className="space-y-6 border border-line/15 p-6">
                  <p className="font-sans text-[10px] uppercase tracking-[0.25em] text-bronze">
                    {line === 'heritage' ? 'Heritage line' : 'Contemporary line'}
                  </p>
                  <AreaField
                    label="Title"
                    value={collections[line].title}
                    onChange={(v) => setCollection(line, 'title', v)}
                    rows={2}
                    hint="One line per row."
                  />
                  <AreaField
                    label="Description"
                    value={collections[line].description}
                    onChange={(v) => setCollection(line, 'description', v)}
                    rows={4}
                  />
                  <ImageField
                    label="Banner image"
                    value={collections[line].image}
                    onChange={(v) => setCollection(line, 'image', v)}
                    hint="Falls back to catalogue photography for this line."
                  />
                </div>
              ))}

              <div className="space-y-6 border-t border-line/15 pt-6">
                <p className="font-sans text-[10px] uppercase tracking-[0.25em] text-bronze">
                  Lookbook chapter
                </p>
                <TextField
                  label="Eyebrow"
                  value={lookbook.eyebrow}
                  onChange={(v) => setField('lookbook', 'eyebrow', v)}
                />
                <AreaField
                  label="Heading"
                  value={lookbook.heading}
                  onChange={(v) => setField('lookbook', 'heading', v)}
                  rows={2}
                  hint="One line per row."
                />
                <AreaField
                  label="Subtext"
                  value={lookbook.subtext}
                  onChange={(v) => setField('lookbook', 'subtext', v)}
                  rows={2}
                />
                <ImageField
                  label="Editorial image"
                  value={lookbook.image}
                  onChange={(v) => setField('lookbook', 'image', v)}
                  hint="Lead plate for the Heritage chapter when no banner is set."
                />
              </div>
            </>
          ) : null}

          {active === 'story' ? (
            <>
              <TextField
                label="Eyebrow"
                value={philosophy.eyebrow}
                onChange={(v) => setField('philosophy', 'eyebrow', v)}
              />
              <AreaField
                label="Heading"
                value={philosophy.heading}
                onChange={(v) => setField('philosophy', 'heading', v)}
                rows={2}
              />
              <AreaField
                label="Body"
                value={philosophy.body}
                onChange={(v) => setField('philosophy', 'body', v)}
                rows={6}
                hint="A blank line starts a new paragraph."
              />
            </>
          ) : null}

          {active === 'club' ? (
            <>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <TextField
                  label="Eyebrow"
                  value={club.eyebrow}
                  onChange={(v) => setField('club', 'eyebrow', v)}
                />
                <TextField
                  label="Heading"
                  value={club.heading}
                  onChange={(v) => setField('club', 'heading', v)}
                />
              </div>
              <AreaField
                label="Description"
                value={club.description}
                onChange={(v) => setField('club', 'description', v)}
                rows={3}
              />
              <TextField
                label="CTA label"
                value={club.ctaLabel}
                onChange={(v) => setField('club', 'ctaLabel', v)}
              />
            </>
          ) : null}

          {active === 'footer' ? (
            <>
              <AreaField
                label="Brand bio"
                value={footer.bio}
                onChange={(v) => setField('footer', 'bio', v)}
                rows={4}
              />
              <TextField
                label="Newsletter heading"
                value={footer.newsletterHeading}
                onChange={(v) => setField('footer', 'newsletterHeading', v)}
              />
              <AreaField
                label="Newsletter text"
                value={footer.newsletterText}
                onChange={(v) => setField('footer', 'newsletterText', v)}
                rows={3}
              />
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <TextField
                  label="Contact email"
                  value={footer.email}
                  onChange={(v) => setField('footer', 'email', v)}
                />
                <TextField
                  label="WhatsApp"
                  value={footer.whatsapp}
                  onChange={(v) => setField('footer', 'whatsapp', v)}
                />
              </div>
              <TextField
                label="Location / operations"
                value={footer.location}
                onChange={(v) => setField('footer', 'location', v)}
              />
              <TextField
                label="Copyright"
                value={footer.copyright}
                onChange={(v) => setField('footer', 'copyright', v)}
              />
            </>
          ) : null}
        </Card>
      </div>

      {/* Sticky save bar — always reachable, shows the unsaved state. */}
      <div className="sticky bottom-0 z-20 mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line/20 bg-canvas/95 py-4 backdrop-blur">
        <span
          className={cn(
            'font-sans text-[10px] uppercase tracking-[0.18em]',
            dirty ? 'text-bronze' : 'text-muted/70',
          )}
        >
          {dirty ? 'Unsaved changes' : 'All changes saved'}
        </span>
        <button type="button" onClick={onSave} disabled={saving} className="btn-solid">
          {saving ? (
            <>
              <LoaderCircle className="h-4 w-4 animate-spin" strokeWidth={1.6} />
              Saving
            </>
          ) : (
            'Save changes'
          )}
        </button>
      </div>
    </div>
  )
}

function Card({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <section className="border border-line/15 bg-surface/40 p-6 md:p-8">
      <div className="mb-6 border-b border-line/15 pb-5">
        <h3 className="font-display text-xl uppercase tracking-tight text-ink">{title}</h3>
        <p className="mt-2 font-sans text-[10px] uppercase tracking-[0.16em] text-muted/80">
          {hint}
        </p>
      </div>
      <div className="space-y-6">{children}</div>
    </section>
  )
}

function TextField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
}) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="field"
      />
    </label>
  )
}

function AreaField({
  label,
  value,
  onChange,
  rows = 3,
  hint,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  rows?: number
  hint?: string
}) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        className="field resize-y"
      />
      {hint ? (
        <span className="mt-1 block font-sans text-[10px] uppercase tracking-[0.16em] text-muted/80">
          {hint}
        </span>
      ) : null}
    </label>
  )
}

function ImageField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  hint?: string
}) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const input = useRef<HTMLInputElement>(null)

  async function onPick(files: FileList | null) {
    if (!files || files.length === 0 || uploading) return
    setError(null)
    setUploading(true)
    try {
      const urls = await uploadImages([files[0]])
      if (urls[0]) onChange(urls[0])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not upload the image.')
    } finally {
      setUploading(false)
      if (input.current) input.current.value = ''
    }
  }

  return (
    <div className="block">
      <span className="label">{label}</span>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        {value ? (
          <div className="relative aspect-[3/2] w-full max-w-[240px] shrink-0 overflow-hidden border border-line/25 bg-surface">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={value} alt="" className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => onChange('')}
              aria-label="Remove image"
              className="absolute right-1 top-1 grid h-6 w-6 place-items-center bg-black/60 text-white transition-colors hover:bg-black/80"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.8} />
            </button>
          </div>
        ) : null}

        <div className="flex-1 space-y-3">
          <input
            ref={input}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => onPick(e.target.files)}
          />
          <button
            type="button"
            onClick={() => input.current?.click()}
            disabled={uploading}
            className="btn-outline inline-flex items-center gap-2"
          >
            {uploading ? (
              <>
                <LoaderCircle className="h-4 w-4 animate-spin" strokeWidth={1.6} />
                Uploading…
              </>
            ) : (
              <>
                <ImagePlus className="h-4 w-4" strokeWidth={1.6} />
                {value ? 'Replace image' : 'Upload image'}
              </>
            )}
          </button>
          <input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="…or paste an image URL"
            spellCheck={false}
            className="field font-sans text-[12px]"
          />
          {hint ? (
            <span className="block font-sans text-[10px] uppercase tracking-[0.16em] text-muted/80">
              {hint}
            </span>
          ) : null}
          {error ? (
            <span className="block font-sans text-[10px] uppercase tracking-[0.14em] text-accent">
              {error}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  )
}

'use client'

import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { CircleAlert, ImagePlus, LoaderCircle, X } from 'lucide-react'
import { saveProduct, saveSiteContent, uploadImages } from '@/lib/api'
import { lockScroll } from '@/lib/scroll'
import { primeSiteContent, useSiteContent } from '@/lib/useSiteContent'
import { cn, slugFromName, titleFromValue } from '@/lib/utils'
import type { Product, Size, Vibe } from '@/lib/types'

const SIZES: Size[] = ['S', 'M', 'L', 'XL']
/** The sentinel option that reveals the inline “add new” field. */
const NEW_OPTION = '__new__'

/** Legacy alias kept so older data stays consistent with the lines. */
const VIBE_BY_COLLECTION: Record<string, Vibe> = {
  heritage: 'old-money',
  contemporary: 'gen-z',
}

interface Taxon {
  value: string
  label: string
}

/**
 * Merge the admin-editable Site Content labels with any values already present
 * on the product (so editing a piece whose line was since removed still works).
 */
function taxonOptions(labels: string[] | undefined, extra: string[]): Taxon[] {
  const map = new Map<string, string>()
  for (const label of labels ?? []) {
    const value = slugFromName(label)
    if (value) map.set(value, label)
  }
  for (const value of extra) {
    if (value && !map.has(value)) map.set(value, titleFromValue(value))
  }
  return [...map].map(([value, label]) => ({ value, label }))
}

interface FormState {
  name: string
  slug: string
  tagline: string
  description: string
  collectionLine: string
  category: string
  regularPrice: string
  memberPrice: string
  fit: string
  fitType: string
  modelInfo: string
  fabric: string
  fabricGsm: string
  noGsm: boolean
  colorName: string
  colorHex: string
  featured: boolean
  badges: string
  tags: string
  images: string
  lifestyleImage: string
  stock: Record<Size, string>
}

type FieldKey =
  | 'name'
  | 'slug'
  | 'tagline'
  | 'description'
  | 'regularPrice'
  | 'memberPrice'
  | 'fit'
  | 'fitType'
  | 'fabric'
  | 'fabricGsm'
  | 'colorName'
  | 'images'
  | 'lifestyleImage'

type Errors = Partial<Record<FieldKey, string>>

function emptyForm(): FormState {
  return {
    name: '',
    slug: '',
    tagline: '',
    description: '',
    collectionLine: 'heritage',
    category: 'shirts',
    regularPrice: '',
    memberPrice: '',
    fit: '',
    fitType: '',
    modelInfo: '',
    fabric: '',
    fabricGsm: '',
    noGsm: false,
    colorName: '',
    colorHex: '#000000',
    featured: false,
    badges: '',
    tags: '',
    images: '',
    lifestyleImage: '',
    stock: { S: '', M: '', L: '', XL: '' },
  }
}

function toForm(product: Product): FormState {
  const collectionLine: string =
    product.collectionLine ?? (product.vibe === 'gen-z' ? 'contemporary' : 'heritage')
  return {
    name: product.name,
    slug: product.slug,
    tagline: product.tagline,
    description: product.description,
    collectionLine,
    category: product.category,
    regularPrice: String(product.regularPrice ?? product.price),
    memberPrice: String(product.memberPrice ?? product.regularPrice ?? product.price),
    fit: product.fit,
    fitType: product.fitType ?? '',
    modelInfo: product.modelInfo ?? '',
    fabric: product.fabric,
    fabricGsm: product.fabricGsm ? String(product.fabricGsm) : '',
    noGsm: !product.fabricGsm,
    colorName: product.colorName,
    colorHex: product.colorHex,
    featured: product.featured,
    badges: product.badges.join(', '),
    tags: (product.seoKeywords?.length ? product.seoKeywords : product.tags ?? []).join(', '),
    images: product.images.join('\n'),
    lifestyleImage: product.lifestyleImage,
    stock: SIZES.reduce<Record<Size, string>>(
      (acc, size) => {
        acc[size] = String(product.sizes.find((s) => s.size === size)?.stock ?? 0)
        return acc
      },
      { S: '', M: '', L: '', XL: '' },
    ),
  }
}

function validate(form: FormState): Errors {
  const errors: Errors = {}
  if (!form.name.trim()) errors.name = 'Name is required.'
  if (!form.slug.trim()) errors.slug = 'Slug is required.'
  if (!form.tagline.trim()) errors.tagline = 'Add a one-line tagline.'
  if (!form.description.trim()) errors.description = 'Add a description.'
  if (!form.fit.trim()) errors.fit = 'State the fit.'
  if (!form.fabric.trim()) errors.fabric = 'State the fabric.'

  const regular = Number(form.regularPrice)
  const regularValid = form.regularPrice.trim() !== '' && Number.isInteger(regular) && regular > 0
  if (!regularValid) {
    errors.regularPrice = 'Enter a whole regular price greater than 0.'
  } else if (regular > 10_000_000) {
    errors.regularPrice = 'That price looks unrealistic.'
  }

  const member = Number(form.memberPrice)
  if (form.memberPrice.trim() === '' || !Number.isInteger(member) || member <= 0) {
    errors.memberPrice = 'Enter a whole Club price greater than 0.'
  } else if (regularValid && member > regular) {
    errors.memberPrice = 'Club price cannot exceed the regular price.'
  }

  const gsm = Number(form.fabricGsm)
  if (!form.noGsm && (!form.fabricGsm.trim() || !Number.isFinite(gsm) || gsm < 50 || gsm > 1000)) {
    errors.fabricGsm = 'GSM must be between 50 and 1000.'
  }

  if (!form.colorName.trim()) errors.colorName = 'Name the colourway.'

  const images = form.images.split('\n').map((s) => s.trim()).filter(Boolean)
  if (images.length === 0) errors.images = 'At least one image URL is required.'
  if (!form.lifestyleImage.trim()) errors.lifestyleImage = 'A lifestyle image is required.'

  return errors
}

export default function ProductFormModal({
  initial,
  onClose,
  onSaved,
}: {
  initial: Product | null
  onClose: () => void
  onSaved: () => void
}) {
  const reduced = useReducedMotion()
  const siteContent = useSiteContent()
  const [form, setForm] = useState<FormState>(() => (initial ? toForm(initial) : emptyForm()))
  const [slugTouched, setSlugTouched] = useState(Boolean(initial))
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  // Inline “+ Add new” state for the two admin-editable taxonomies.
  const [adding, setAdding] = useState<'collectionLine' | 'category' | null>(null)
  const [newValue, setNewValue] = useState('')
  const [taxonBusy, setTaxonBusy] = useState(false)
  const [taxonError, setTaxonError] = useState<string | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  const collectionOptions = useMemo(
    () =>
      taxonOptions(siteContent.collectionLines, [
        form.collectionLine,
        initial?.collectionLine ?? '',
      ]),
    [siteContent.collectionLines, form.collectionLine, initial],
  )
  const categoryOptions = useMemo(
    () => taxonOptions(siteContent.categories, [form.category, initial?.category ?? '']),
    [siteContent.categories, form.category, initial],
  )

  /** Persist a brand-new label to Site Content, then select it on the form. */
  async function addTaxon(field: 'collectionLine' | 'category') {
    const label = newValue.trim()
    if (!label || taxonBusy) return
    const value = slugFromName(label)
    if (!value) {
      setTaxonError('Use at least one letter or number.')
      return
    }
    setTaxonBusy(true)
    setTaxonError(null)
    try {
      const key = field === 'collectionLine' ? 'collectionLines' : 'categories'
      const existing = siteContent[key] ?? []
      if (!existing.some((item) => slugFromName(item) === value)) {
        const saved = await saveSiteContent({ ...siteContent, [key]: [...existing, label] })
        primeSiteContent(saved)
      }
      set(field, value)
      setAdding(null)
      setNewValue('')
    } catch (err) {
      setTaxonError(err instanceof Error ? err.message : 'Could not save the new option.')
    } finally {
      setTaxonBusy(false)
    }
  }

  useEffect(() => {
    lockScroll(true)
    return () => lockScroll(false)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [saving, onClose])

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  function onNameChange(value: string) {
    setForm((f) => ({ ...f, name: value, slug: slugTouched ? f.slug : slugFromName(value) }))
  }

  function setStock(size: Size, value: string) {
    setForm((f) => ({ ...f, stock: { ...f.stock, [size]: value } }))
  }

  const imageUrls = form.images.split('\n').map((s) => s.trim()).filter(Boolean)

  function removeImage(url: string) {
    setForm((f) => ({
      ...f,
      images: f.images
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        .filter((u) => u !== url)
        .join('\n'),
    }))
  }

  async function onPickFiles(files: FileList | null) {
    if (!files || files.length === 0 || uploading) return
    setUploadError(null)
    setUploading(true)
    try {
      const urls = await uploadImages(Array.from(files).slice(0, 6))
      setForm((f) => ({
        ...f,
        images: [...f.images.split('\n').map((s) => s.trim()).filter(Boolean), ...urls].join('\n'),
      }))
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Could not upload the images.')
    } finally {
      setUploading(false)
      if (fileInput.current) fileInput.current.value = ''
    }
  }

  const totalStockDraft = SIZES.reduce((sum, size) => sum + (Number(form.stock[size]) || 0), 0)
  const zeroStock = totalStockDraft === 0

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      setFormError('Fix the highlighted fields before saving.')
      return
    }
    setFormError(null)

    const images = form.images.split('\n').map((s) => s.trim()).filter(Boolean)
    const badges = form.badges.split(',').map((s) => s.trim()).filter(Boolean)
    const tags = form.tags.split(',').map((s) => s.trim()).filter(Boolean)
    const regularPrice = Number(form.regularPrice)
    const memberPrice = Number(form.memberPrice)

    const product: Product = {
      _id: initial?._id ?? `new-${Date.now()}`,
      slug: form.slug.trim(),
      name: form.name.trim(),
      tagline: form.tagline.trim(),
      description: form.description.trim(),
      collectionLine: form.collectionLine,
      // Legacy alias — keeps older data consistent with the new lines.
      vibe: VIBE_BY_COLLECTION[form.collectionLine],
      category: form.category,
      regularPrice,
      memberPrice,
      // Backward-compatible alias = regularPrice.
      price: regularPrice,
      currency: 'PKR',
      images,
      lifestyleImage: form.lifestyleImage.trim(),
      fit: form.fit.trim(),
      fitType: form.fitType.trim() || undefined,
      modelInfo: form.modelInfo.trim() || undefined,
      fabric: form.fabric.trim(),
      fabricGsm: form.noGsm ? 0 : Number(form.fabricGsm),
      colorName: form.colorName.trim(),
      colorHex: form.colorHex.trim() || '#000000',
      sizes: SIZES.map((size) => ({ size, stock: Math.max(0, Number(form.stock[size]) || 0) })),
      badges,
      tags,
      // Mirrored so <meta keywords> / JSON-LD always have a value.
      seoKeywords: tags,
      featured: form.featured,
      rating: initial?.rating ?? 0,
      reviewsCount: initial?.reviewsCount ?? 0,
      createdAt: initial?.createdAt ?? new Date().toISOString(),
    }

    setSaving(true)
    try {
      await saveProduct(product)
      onSaved()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not save the product.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <motion.div
        key="backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        onClick={onClose}
        className="fixed inset-0 z-[116] bg-black/60 backdrop-blur-[2px]"
      />

      <motion.div
        key="panel"
        role="dialog"
        aria-modal="true"
        aria-label={initial ? 'Edit product' : 'New product'}
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduced ? { opacity: 0 } : { opacity: 0, y: 24 }}
        transition={{ type: 'spring', stiffness: 260, damping: 30, mass: 0.9 }}
        className="glass fixed inset-x-0 bottom-0 top-0 z-[118] mx-auto flex max-w-3xl flex-col border-x border-line/20 sm:inset-y-6 sm:bottom-auto sm:max-h-[90vh]"
      >
        <header className="flex items-center justify-between border-b border-line/15 px-6 py-5">
          <div>
            <p className="eyebrow">{initial ? 'Edit product' : 'New product'}</p>
            <p className="mt-1 font-display text-xl uppercase tracking-tight text-ink">
              {form.name.trim() || 'Untitled'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-9 w-9 place-items-center text-muted transition-colors duration-300 hover:text-ink"
          >
            <X className="h-5 w-5" strokeWidth={1.6} />
          </button>
        </header>

        <form
          onSubmit={onSubmit}
          noValidate
          data-lenis-prevent
          className="flex-1 overflow-y-auto overscroll-contain px-6 py-6 no-bar"
        >
          <div className="space-y-6">
            <label className="block">
              <span className="label">Name</span>
              <input value={form.name} onChange={(e) => onNameChange(e.target.value)} className="field" />
              <FieldError message={errors.name} />
            </label>

            <label className="block">
              <span className="label">Slug</span>
              <input
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true)
                  set('slug', e.target.value)
                }}
                spellCheck={false}
                className="field font-sans text-[13px]"
              />
              <span className="mt-1 block font-sans text-[10px] uppercase tracking-[0.16em] text-muted/80">
                Auto-derived from the name until edited.
              </span>
              <FieldError message={errors.slug} />
            </label>

            <label className="block">
              <span className="label">Tagline</span>
              <input value={form.tagline} onChange={(e) => set('tagline', e.target.value)} className="field" />
              <FieldError message={errors.tagline} />
            </label>

            <label className="block">
              <span className="label">Description</span>
              <textarea
                value={form.description}
                onChange={(e) => set('description', e.target.value)}
                rows={4}
                className="field resize-y"
              />
              <FieldError message={errors.description} />
            </label>

            <div className="grid gap-6 sm:grid-cols-2">
              <TaxonSelect
                label="Collection line"
                placeholder="e.g. Winter Drop"
                value={form.collectionLine}
                options={collectionOptions}
                onChange={(v) => set('collectionLine', v)}
                adding={adding === 'collectionLine'}
                onStartAdd={() => {
                  setAdding('collectionLine')
                  setNewValue('')
                  setTaxonError(null)
                }}
                draft={newValue}
                onDraft={setNewValue}
                onAdd={() => addTaxon('collectionLine')}
                busy={taxonBusy}
                error={taxonError}
              />

              <TaxonSelect
                label="Category"
                placeholder="e.g. Jackets"
                value={form.category}
                options={categoryOptions}
                onChange={(v) => set('category', v)}
                adding={adding === 'category'}
                onStartAdd={() => {
                  setAdding('category')
                  setNewValue('')
                  setTaxonError(null)
                }}
                draft={newValue}
                onDraft={setNewValue}
                onAdd={() => addTaxon('category')}
                busy={taxonBusy}
                error={taxonError}
              />
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <label className="block">
                <span className="label">Regular price (PKR)</span>
                <input
                  inputMode="numeric"
                  value={form.regularPrice}
                  onChange={(e) => set('regularPrice', e.target.value)}
                  placeholder="5400"
                  className="field font-sans tabular-nums"
                />
                <FieldError message={errors.regularPrice} />
              </label>

              <label className="block">
                <span className="label">Club price (PKR)</span>
                <input
                  inputMode="numeric"
                  value={form.memberPrice}
                  onChange={(e) => set('memberPrice', e.target.value)}
                  placeholder="4600"
                  className="field font-sans tabular-nums text-bronze"
                />
                <span className="mt-1 block font-sans text-[10px] uppercase tracking-[0.16em] text-bronze">
                  VXSWEAR Club price — must not exceed the regular price.
                </span>
                <FieldError message={errors.memberPrice} />
              </label>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <label className="block">
                <span className="label">Fit</span>
                <input value={form.fit} onChange={(e) => set('fit', e.target.value)} className="field" />
                <FieldError message={errors.fit} />
              </label>

              <label className="block">
                <span className="label">Fit type (optional)</span>
                <input
                  value={form.fitType}
                  onChange={(e) => set('fitType', e.target.value)}
                  placeholder="tailored"
                  spellCheck={false}
                  className="field font-sans text-[13px]"
                />
                <FieldError message={errors.fitType} />
              </label>
            </div>

            <label className="block">
              <span className="label">Model fit info (optional)</span>
              <input
                value={form.modelInfo}
                onChange={(e) => set('modelInfo', e.target.value)}
                placeholder={`Model is 5'11" wearing Size L`}
                className="field"
              />
              <span className="mt-1 block font-sans text-[10px] uppercase tracking-[0.16em] text-muted/80">
                Shown subtly above the size selector on the product page.
              </span>
            </label>

            <div className="grid gap-6 sm:grid-cols-2">
              <label className="block">
                <span className="label">Fabric</span>
                <input value={form.fabric} onChange={(e) => set('fabric', e.target.value)} className="field" />
                <FieldError message={errors.fabric} />
              </label>

              <label className="block">
                <span className="label">Fabric GSM</span>
                <div className="flex items-stretch gap-2">
                  <input
                    inputMode="numeric"
                    value={form.noGsm ? '' : form.fabricGsm}
                    onChange={(e) => set('fabricGsm', e.target.value)}
                    disabled={form.noGsm}
                    placeholder={form.noGsm ? 'No GSM' : undefined}
                    className="field font-sans tabular-nums disabled:opacity-40"
                  />
                  <button
                    type="button"
                    onClick={() => set('noGsm', !form.noGsm)}
                    aria-pressed={form.noGsm}
                    className={cn(
                      'shrink-0 border px-4 font-sans text-[10px] uppercase tracking-[0.2em] transition-colors duration-300 ease-vxs',
                      form.noGsm
                        ? 'border-accent text-accent'
                        : 'border-line/25 text-muted hover:text-ink',
                    )}
                  >
                    No GSM
                  </button>
                </div>
                <FieldError message={errors.fabricGsm} />
              </label>
            </div>

            <label className="block">
              <span className="label">Colour name</span>
              <input
                value={form.colorName}
                onChange={(e) => set('colorName', e.target.value)}
                className="field"
              />
              <FieldError message={errors.colorName} />
            </label>

            <div className="grid gap-6 sm:grid-cols-2">
              <label className="block">
                <span className="label">Colour hex</span>
                <span className="flex items-center gap-3">
                  <span
                    aria-hidden
                    className="h-6 w-6 shrink-0 border border-line/25"
                    style={{ background: form.colorHex }}
                  />
                  <input
                    value={form.colorHex}
                    onChange={(e) => set('colorHex', e.target.value)}
                    spellCheck={false}
                    className="field font-sans text-[13px]"
                  />
                </span>
              </label>

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={() => set('featured', !form.featured)}
                  aria-pressed={form.featured}
                  className={cn(
                    'flex w-full items-center justify-between border px-4 py-3 font-sans text-[10px] uppercase tracking-[0.2em] transition-colors duration-300 ease-vxs',
                    form.featured
                      ? 'border-accent text-accent'
                      : 'border-line/25 text-muted hover:text-ink',
                  )}
                >
                  Featured
                  <span>{form.featured ? 'On' : 'Off'}</span>
                </button>
              </div>
            </div>

            <label className="block">
              <span className="label">Badges (comma separated)</span>
              <input
                value={form.badges}
                onChange={(e) => set('badges', e.target.value)}
                placeholder="European Flax, Breathable Weave"
                className="field"
              />
            </label>

            <label className="block">
              <span className="label">Tags &amp; SEO keywords (comma separated)</span>
              <textarea
                value={form.tags}
                onChange={(e) => set('tags', e.target.value)}
                rows={2}
                placeholder="linen shirt karachi, quiet luxury pakistan, heritage tailoring"
                className="field resize-y"
              />
              <span className="mt-1 block font-sans text-[10px] uppercase tracking-[0.16em] text-muted/80">
                Populates the product&apos;s search tags, meta keywords and structured data.
              </span>
            </label>

            <div className="block">
              <span className="label">Product images</span>
              <input
                ref={fileInput}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="hidden"
                onChange={(e) => onPickFiles(e.target.files)}
              />
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                disabled={uploading}
                className="btn-outline inline-flex w-full items-center justify-center gap-2 sm:w-auto"
              >
                {uploading ? (
                  <>
                    <LoaderCircle className="h-4 w-4 animate-spin" strokeWidth={1.6} />
                    Uploading…
                  </>
                ) : (
                  <>
                    <ImagePlus className="h-4 w-4" strokeWidth={1.6} />
                    Upload images
                  </>
                )}
              </button>
              <span className="mt-2 block font-sans text-[10px] uppercase tracking-[0.16em] text-muted/80">
                JPEG, PNG or WebP · max 3.5 MB each · up to 6 images.
              </span>
              <FieldError message={uploadError ?? undefined} />

              {imageUrls.length > 0 ? (
                <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
                  {imageUrls.map((url) => (
                    <div
                      key={url}
                      className="group relative aspect-[3/4] overflow-hidden border border-line/25 bg-surface"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt="" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeImage(url)}
                        aria-label="Remove image"
                        className="absolute right-1 top-1 grid h-6 w-6 place-items-center bg-black/60 text-white transition-colors hover:bg-black/80"
                      >
                        <X className="h-3.5 w-3.5" strokeWidth={1.8} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}

              <label className="mt-4 block">
                <span className="label">…or paste image URLs (one per line)</span>
                <textarea
                  value={form.images}
                  onChange={(e) => set('images', e.target.value)}
                  rows={3}
                  placeholder={'https://…\nhttps://…'}
                  spellCheck={false}
                  className="field font-sans text-[12px]"
                />
                <FieldError message={errors.images} />
              </label>
            </div>

            <label className="block">
              <span className="label">Lifestyle image URL</span>
              <input
                value={form.lifestyleImage}
                onChange={(e) => set('lifestyleImage', e.target.value)}
                placeholder="https://…"
                spellCheck={false}
                className="field font-sans text-[12px]"
              />
              <FieldError message={errors.lifestyleImage} />
            </label>

            <div>
              <span className="label">Stock by size</span>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {SIZES.map((size) => (
                  <label key={size} className="block">
                    <span className="mb-1 block text-center font-sans text-[10px] uppercase tracking-[0.25em] text-muted">
                      {size}
                    </span>
                    <input
                      inputMode="numeric"
                      value={form.stock[size]}
                      onChange={(e) => setStock(size, e.target.value)}
                      className="field text-center font-sans tabular-nums"
                    />
                  </label>
                ))}
              </div>
              {zeroStock ? (
                <p className="mt-3 flex items-start gap-3 border border-line/20 px-4 py-3 font-sans text-[10px] uppercase tracking-[0.14em] text-accent">
                  <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={1.6} />
                  <span>Every size is zero — this product will show as sold out. You can still save.</span>
                </p>
              ) : null}
            </div>
          </div>

          {formError ? (
            <p
              role="alert"
              className="mt-8 flex items-start gap-3 border border-line/20 px-4 py-3 font-sans text-[10px] uppercase tracking-[0.14em] text-accent"
            >
              <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={1.6} />
              <span>{formError}</span>
            </p>
          ) : null}

          <div className="mt-8 flex flex-col gap-3 border-t border-line/15 pt-6 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className="btn-outline sm:w-auto">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-solid sm:w-auto">
              {saving ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" strokeWidth={1.6} />
                  Saving
                </>
              ) : initial ? (
                'Save changes'
              ) : (
                'Create product'
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </>
  )
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return (
    <span className="mt-1 block font-sans text-[10px] uppercase tracking-[0.14em] text-accent">
      {message}
    </span>
  )
}

/**
 * Admin-editable taxonomy picker — a select of the Site Content options plus an
 * inline “add new” row that persists the new label for future products.
 */
function TaxonSelect({
  label,
  placeholder,
  value,
  options,
  onChange,
  adding,
  onStartAdd,
  draft,
  onDraft,
  onAdd,
  busy,
  error,
}: {
  label: string
  placeholder: string
  value: string
  options: Taxon[]
  onChange: (value: string) => void
  adding: boolean
  onStartAdd: () => void
  draft: string
  onDraft: (value: string) => void
  onAdd: () => void
  busy: boolean
  error: string | null
}) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <select
        value={value}
        onChange={(e) => {
          if (e.target.value === NEW_OPTION) {
            onStartAdd()
            return
          }
          onChange(e.target.value)
        }}
        className="field"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
        <option value={NEW_OPTION}>+ Add new…</option>
      </select>

      {adding ? (
        <span className="mt-3 flex items-stretch gap-2">
          <input
            value={draft}
            onChange={(e) => onDraft(e.target.value)}
            placeholder={placeholder}
            spellCheck={false}
            className="field"
          />
          <button type="button" onClick={onAdd} disabled={busy} className="btn-outline shrink-0">
            {busy ? <LoaderCircle className="h-4 w-4 animate-spin" strokeWidth={1.6} /> : 'Add'}
          </button>
        </span>
      ) : null}

      <FieldError message={error ?? undefined} />
    </label>
  )
}

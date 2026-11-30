'use client'

import { useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { Check, Copy, LoaderCircle, Pencil, Plus, Trash2, X } from 'lucide-react'
import SmartImage from '@/components/SmartImage'
import ProductFormModal from './ProductFormModal'
import { deleteProduct, saveProduct } from '@/lib/api'
import {
  categoryLabel,
  cn,
  COLLECTION_LABEL,
  formatPKR,
  titleFromValue,
  totalStock,
  VIBE_LABEL,
} from '@/lib/utils'
import type { Product } from '@/lib/types'

/** Collection line label — collectionLine wins, legacy vibe rows fall back. */
function collectionLabel(product: Product) {
  return (
    (product.collectionLine
      ? COLLECTION_LABEL[product.collectionLine] ?? titleFromValue(product.collectionLine)
      : undefined) ??
    VIBE_LABEL[product.vibe] ??
    product.vibe
  )
}

/** Append -2, -3 … until the slug is free, so duplicate _ids never collide. */
function uniqueSlug(base: string, taken: string[]): string {
  const set = new Set(taken)
  if (!set.has(base)) return base
  let n = 2
  while (set.has(`${base}-${n}`)) n += 1
  return `${base}-${n}`
}

export default function ProductsTable({
  products,
  onRefresh,
}: {
  products: Product[]
  onRefresh: () => void
}) {
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  function openNew() {
    setEditing(null)
    setModalOpen(true)
  }

  function openEdit(product: Product) {
    setEditing(product)
    setModalOpen(true)
  }

  async function duplicate(product: Product) {
    if (busyId) return
    setBusyId(product._id)
    try {
      await saveProduct({
        ...product,
        _id: `new-${Date.now()}`,
        slug: uniqueSlug(`${product.slug}-copy`, products.map((p) => p.slug)),
        name: `${product.name} (Copy)`,
        createdAt: new Date().toISOString(),
      })
      onRefresh()
    } finally {
      setBusyId(null)
    }
  }

  async function remove(id: string) {
    if (busyId) return
    setBusyId(id)
    try {
      await deleteProduct(id)
      setConfirmId(null)
      onRefresh()
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Catalog</p>
          <p className="mt-2 font-display text-2xl uppercase tracking-tight text-ink">
            {products.length} product{products.length === 1 ? '' : 's'}
          </p>
        </div>
        <button type="button" onClick={openNew} className="btn-solid">
          <Plus className="h-4 w-4" strokeWidth={1.8} />
          New product
        </button>
      </div>

      <div>
        <div className="hidden gap-4 border-b border-line/20 pb-3 lg:grid lg:grid-cols-[64px_1.6fr_130px_120px_150px_80px_80px_190px]">
          {['', 'Product', 'Collection', 'Category', 'Price', 'Stock', 'GSM', 'Actions'].map((h, i) => (
            <span key={`${h}-${i}`} className="eyebrow">
              {h}
            </span>
          ))}
        </div>

        {products.length === 0 ? (
          <p className="border-t border-line/15 py-16 text-center font-sans text-[11px] uppercase tracking-[0.25em] text-muted">
            No products yet — create the first one
          </p>
        ) : (
          products.map((product) => {
            const stock = totalStock(product)
            const confirming = confirmId === product._id
            return (
              <div
                key={product._id}
                className="grid gap-x-4 gap-y-4 border-t border-line/15 py-5 lg:grid-cols-[64px_1.6fr_130px_120px_150px_80px_80px_190px] lg:items-center"
              >
                <SmartImage
                  src={product.images[0]}
                  alt={product.name}
                  prompt={`${product.name}, ${collectionLabel(product)} editorial product photography`}
                  colorHex={product.colorHex}
                  className="h-14 w-12 lg:h-16 lg:w-14"
                  sizes="64px"
                />

                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-[13px] text-ink">
                    <span className="truncate">{product.name}</span>
                    {product.featured ? (
                      <span className="shrink-0 border border-accent/60 px-2 py-0.5 font-sans text-[9px] uppercase tracking-[0.18em] text-accent">
                        Featured
                      </span>
                    ) : null}
                  </p>
                  <p className="mt-0.5 truncate font-sans text-[10px] tracking-[0.12em] text-muted">
                    /{product.slug}
                  </p>
                </div>

                <Cell label="Collection">
                  <span className="font-sans text-[10px] uppercase tracking-[0.18em] text-ink">
                    {collectionLabel(product)}
                  </span>
                </Cell>

                <Cell label="Category">
                  <span className="font-sans text-[10px] uppercase tracking-[0.18em] text-muted">
                    {categoryLabel(product.category)}
                  </span>
                </Cell>

                <Cell label="Price">
                  <span className="flex flex-col gap-0.5">
                    <span className="font-sans text-[13px] tabular-nums text-ink">
                      {formatPKR(product.regularPrice ?? product.price)}
                    </span>
                    <span className="font-sans text-[11px] tabular-nums text-bronze">
                      Club {formatPKR(product.memberPrice)}
                    </span>
                  </span>
                </Cell>

                <Cell label="Stock">
                  <span
                    className={cn(
                      'font-sans text-[13px] tabular-nums',
                      stock === 0 ? 'text-muted' : 'text-ink',
                    )}
                  >
                    {stock}
                  </span>
                </Cell>

                <Cell label="GSM">
                  <span className="font-sans text-[13px] tabular-nums text-muted">
                    {product.fabricGsm}
                  </span>
                </Cell>

                <div className="flex items-center justify-end gap-2">
                  {confirming ? (
                    <div className="flex items-center gap-2">
                      <span className="font-sans text-[10px] uppercase tracking-[0.16em] text-muted">
                        Delete?
                      </span>
                      <button
                        type="button"
                        onClick={() => remove(product._id)}
                        disabled={busyId === product._id}
                        aria-label="Confirm delete"
                        className="grid h-8 w-8 place-items-center border border-accent text-accent transition-colors duration-300 hover:bg-accent hover:text-canvas"
                      >
                        {busyId === product._id ? (
                          <LoaderCircle className="h-4 w-4 animate-spin" strokeWidth={1.6} />
                        ) : (
                          <Check className="h-4 w-4" strokeWidth={1.8} />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmId(null)}
                        aria-label="Cancel delete"
                        className="grid h-8 w-8 place-items-center border border-line/25 text-muted transition-colors duration-300 hover:text-ink"
                      >
                        <X className="h-4 w-4" strokeWidth={1.8} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <IconButton label={`Edit ${product.name}`} onClick={() => openEdit(product)}>
                        <Pencil className="h-4 w-4" strokeWidth={1.6} />
                      </IconButton>
                      <IconButton
                        label={`Duplicate ${product.name}`}
                        onClick={() => duplicate(product)}
                        busy={busyId === product._id}
                      >
                        <Copy className="h-4 w-4" strokeWidth={1.6} />
                      </IconButton>
                      <IconButton
                        label={`Delete ${product.name}`}
                        onClick={() => setConfirmId(product._id)}
                        danger
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.6} />
                      </IconButton>
                    </>
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>

      <AnimatePresence>
        {modalOpen ? (
          <ProductFormModal
            key="product-form"
            initial={editing}
            onClose={() => setModalOpen(false)}
            onSaved={() => {
              setModalOpen(false)
              onRefresh()
            }}
          />
        ) : null}
      </AnimatePresence>
    </div>
  )
}

function Cell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 lg:block">
      <span className="eyebrow lg:hidden">{label}</span>
      {children}
    </div>
  )
}

function IconButton({
  label,
  onClick,
  busy = false,
  danger = false,
  children,
}: {
  label: string
  onClick: () => void
  busy?: boolean
  danger?: boolean
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      disabled={busy}
      className={cn(
        'grid h-8 w-8 place-items-center border border-line/20 text-muted transition-colors duration-300 ease-vxs hover:text-ink disabled:opacity-40',
        danger && 'hover:border-accent hover:text-accent',
      )}
    >
      {busy ? <LoaderCircle className="h-4 w-4 animate-spin" strokeWidth={1.6} /> : children}
    </button>
  )
}

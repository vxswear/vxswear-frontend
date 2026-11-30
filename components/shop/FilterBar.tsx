'use client'

import { useMemo } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import ChipGroup, { type ChipOption } from './ChipGroup'
import { useSiteContent } from '@/lib/useSiteContent'
import { categoryLabel, cn, collectionLabel, slugFromName } from '@/lib/utils'
import type { Product } from '@/lib/types'

export interface ShopFilters {
  collection: string
  category: string
  size: string
  price: string
  sort: string
  search: string
}

export const PRICE_RANGES: Record<string, { label: string; min?: number; max?: number }> = {
  all: { label: 'Any price' },
  'under-4000': { label: 'Under 4,000', max: 3999 },
  '4000-6000': { label: '4,000 – 6,000', min: 4000, max: 6000 },
  'above-6000': { label: 'Above 6,000', min: 6001 },
}

const SORTS: ChipOption[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price ↑' },
  { value: 'price-desc', label: 'Price ↓' },
  { value: 'rating', label: 'Top rated' },
]

/**
 * Build filter chips from the admin-editable Site Content labels merged with the
 * values actually present on live products, so new lines/categories appear here
 * automatically without any code change.
 */
function taxonChips(
  labels: string[] | undefined,
  products: Product[],
  key: 'collectionLine' | 'category',
  labelFor: (value: string) => string,
): ChipOption[] {
  const map = new Map<string, string>()
  for (const label of labels ?? []) {
    const value = slugFromName(label)
    if (value) map.set(value, label)
  }
  for (const product of products) {
    const value = product[key]
    if (value && !map.has(value)) map.set(value, labelFor(value))
  }
  return [
    { value: 'all', label: 'All', count: products.length },
    ...[...map].map(([value, label]) => ({
      value,
      label,
      count: products.filter((p) => p[key] === value).length,
    })),
  ]
}

export default function FilterBar({
  filters,
  onChange,
  onClear,
  resultCount,
  products,
}: {
  filters: ShopFilters
  onChange: (patch: Partial<ShopFilters>) => void
  onClear: () => void
  resultCount: number
  products: Product[]
}) {
  const siteContent = useSiteContent()
  const collectionOptions = useMemo(
    () => taxonChips(siteContent.collectionLines, products, 'collectionLine', collectionLabel),
    [siteContent.collectionLines, products],
  )
  const categoryOptions = useMemo(
    () => taxonChips(siteContent.categories, products, 'category', categoryLabel),
    [siteContent.categories, products],
  )

  const activeCount = [
    filters.collection !== 'all',
    filters.category !== 'all',
    filters.size !== 'all',
    filters.price !== 'all',
    filters.search !== '',
  ].filter(Boolean).length

  return (
    <div className="glass sticky top-[var(--nav-h)] z-40 border-y border-line">
      <div className="shell flex flex-col gap-3 py-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <ChipGroup
            groupId="collection"
            label="Collection"
            value={filters.collection}
            onChange={(collection) => onChange({ collection })}
            options={collectionOptions}
          />
          <span className="hidden h-5 w-px bg-line lg:block" />
          <ChipGroup
            groupId="category"
            label="Category"
            value={filters.category}
            onChange={(category) => onChange({ category })}
            options={categoryOptions}
          />
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <ChipGroup
            groupId="size"
            label="Size"
            value={filters.size}
            onChange={(size) => onChange({ size })}
            options={[
              { value: 'all', label: 'Any' },
              { value: 'S', label: 'S' },
              { value: 'M', label: 'M' },
              { value: 'L', label: 'L' },
              { value: 'XL', label: 'XL' },
            ]}
          />
          <span className="hidden h-5 w-px bg-line lg:block" />
          <ChipGroup
            groupId="price"
            label="Price"
            value={filters.price}
            onChange={(price) => onChange({ price })}
            options={Object.entries(PRICE_RANGES).map(([value, range]) => ({
              value,
              label: range.label,
            }))}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
          <div className="flex items-center gap-3">
            <SlidersHorizontal size={14} strokeWidth={1.5} className="text-muted" />
            <span className="font-sans text-[10px] uppercase tracking-wide2 text-muted">
              {resultCount} {resultCount === 1 ? 'piece' : 'pieces'}
              {activeCount > 0 && ` · ${activeCount} filter${activeCount === 1 ? '' : 's'} on`}
            </span>
            {activeCount > 0 && (
              <button
                onClick={onClear}
                className="flex items-center gap-1.5 font-sans text-[10px] uppercase tracking-wide2 text-ink transition-colors duration-700 hover:text-bronze"
              >
                <X size={12} strokeWidth={2} />
                Clear
              </button>
            )}
          </div>

          <div className="flex flex-1 items-center gap-6 sm:flex-none">
            <label className="flex flex-1 items-center gap-2 border-b border-line py-1.5 transition-colors duration-700 focus-within:border-ink sm:w-52">
              <Search size={13} strokeWidth={1.6} className="shrink-0 text-muted" />
              <input
                value={filters.search}
                onChange={(e) => onChange({ search: e.target.value })}
                placeholder="Search the collection"
                aria-label="Search products"
                className="w-full bg-transparent font-sans text-[10px] uppercase tracking-wide2 outline-none placeholder:text-muted/60"
              />
            </label>

            <div className="no-bar flex items-center gap-1 overflow-x-auto">
              {SORTS.map((option) => (
                <button
                  key={option.value}
                  onClick={() => onChange({ sort: option.value })}
                  className={cn(
                    'shrink-0 px-3 py-1.5 font-sans text-[10px] uppercase tracking-wide2 transition-colors duration-700',
                    filters.sort === option.value
                      ? 'bg-ink text-canvas'
                      : 'text-muted hover:text-ink',
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

'use client'

import ProductCard from './ProductCard'
import type { Product } from '@/lib/types'
import { cn } from '@/lib/utils'

export default function ProductGrid({
  products,
  columns = 4,
  className,
  priorityCount = 0,
}: {
  products: Product[]
  columns?: 2 | 3 | 4
  className?: string
  priorityCount?: number
}) {
  const gridCols = {
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  }[columns]

  if (!products.length) {
    return (
      <div className="flex flex-col items-center gap-4 border border-line py-24 text-center">
        <p className="display text-3xl text-ink">No pieces available yet</p>
        <p className="max-w-[38ch] text-sm text-muted">
          Nothing matches this combination right now. Try widening the filters or check back shortly.
        </p>
      </div>
    )
  }

  return (
    <div className={cn('grid gap-x-4 gap-y-12 sm:gap-x-6', gridCols, className)}>
      {products.map((product, i) => (
        <ProductCard key={product._id} product={product} index={i} priority={i < priorityCount} />
      ))}
    </div>
  )
}

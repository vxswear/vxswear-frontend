import { Suspense } from 'react'
import type { Metadata } from 'next'
import { LoaderCircle } from 'lucide-react'
import AdminConsole from '@/components/admin/AdminConsole'

export const metadata: Metadata = {
  title: 'Console',
  description: 'VXSWEAR operations console.',
  robots: { index: false, follow: false },
}

export default function AdminPage() {
  return (
    <Suspense fallback={<ConsoleFallback />}>
      <AdminConsole />
    </Suspense>
  )
}

function ConsoleFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-canvas pt-28 text-ink">
      <span className="flex items-center gap-3 font-sans text-[11px] uppercase tracking-[0.3em] text-muted">
        <LoaderCircle className="h-4 w-4 animate-spin" strokeWidth={1.6} />
        Loading console
      </span>
    </div>
  )
}

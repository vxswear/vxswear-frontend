import HomePage from '@/components/HomePage'

// Products and storefront copy live in the API / localStorage, so the homepage
// must never be served as a stale pre-rendered shell.
export const dynamic = 'force-dynamic'
export const revalidate = 0

export default function Page() {
  return <HomePage />
}

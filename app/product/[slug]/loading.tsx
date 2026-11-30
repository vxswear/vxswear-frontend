/** Cashmere-stone skeleton mirroring the product detail layout. */
export default function ProductLoading() {
  return (
    <section className="shell pb-24 pt-[calc(var(--nav-h)+2.5rem)]">
      <div className="h-3 w-52 bg-[#F7F7F7]" />

      <div className="mt-8 grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <div className="flex flex-col gap-4 lg:flex-row-reverse lg:gap-6">
          <div className="aspect-[4/5] flex-1 animate-pulse bg-[#F7F7F7]" />
          <div className="flex gap-3 lg:w-24 lg:flex-col">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-24 w-20 shrink-0 bg-[#F7F7F7] lg:h-28 lg:w-full" />
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="h-3 w-32 bg-[#F7F7F7]" />
          <div className="h-12 w-3/4 bg-[#F7F7F7]" />
          <div className="h-4 w-full bg-[#F7F7F7]" />
          <div className="h-6 w-1/2 bg-[#F7F7F7]" />
          <div className="mt-4 grid grid-cols-4 gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-11 bg-[#F7F7F7]" />
            ))}
          </div>
          <div className="mt-4 h-12 w-full bg-[#F7F7F7]" />
          <div className="mt-2 h-3 w-2/3 bg-[#F7F7F7]" />
          <div className="h-3 w-1/2 bg-[#F7F7F7]" />
        </div>
      </div>
    </section>
  )
}

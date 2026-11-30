/** Cashmere-stone grid skeleton while the shop catalogue loads. */
export default function ShopLoading() {
  return (
    <>
      <section className="shell pb-10 pt-[calc(var(--nav-h)+4rem)]">
        <div className="h-3 w-40 bg-[#F7F7F7]" />
        <div className="mt-4 h-12 w-2/3 max-w-md bg-[#F7F7F7]" />
        <div className="mt-6 h-4 w-full max-w-[58ch] bg-[#F7F7F7]" />
      </section>

      <section className="shell section-pad pt-14">
        <div className="grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex flex-col">
              <div className="aspect-[3/4] w-full animate-pulse bg-[#F7F7F7]" />
              <div className="mt-4 h-3 w-3/4 animate-pulse bg-[#F7F7F7]" />
              <div className="mt-2 h-3 w-1/2 animate-pulse bg-[#F7F7F7]" />
            </div>
          ))}
        </div>
      </section>
    </>
  )
}

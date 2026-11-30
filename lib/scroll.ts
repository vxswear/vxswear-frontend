import type Lenis from 'lenis'

declare global {
  interface Window {
    __vxsLenis?: Lenis
  }
}

export function getLenis(): Lenis | undefined {
  return typeof window === 'undefined' ? undefined : window.__vxsLenis
}

export function setLenis(lenis?: Lenis) {
  if (typeof window === 'undefined') return
  window.__vxsLenis = lenis
}

/** Scroll to an element or offset, preferring the Lenis instance when present. */
export function scrollToTarget(target: string | number, offset = -72) {
  const lenis = getLenis()
  if (lenis) {
    lenis.scrollTo(target, { offset, duration: 1.1 })
    return
  }
  if (typeof target === 'number') {
    window.scrollTo({ top: target + offset, behavior: 'smooth' })
    return
  }
  const el = document.querySelector(target)
  el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

/** Lock/unlock page scroll — used by the preloader, cart drawer and modals. */
export function lockScroll(locked: boolean) {
  const lenis = getLenis()
  if (lenis) {
    if (locked) lenis.stop()
    else lenis.start()
  }
  if (typeof document === 'undefined') return
  document.documentElement.style.overflow = locked ? 'hidden' : ''
  document.body.style.overflow = locked ? 'hidden' : ''
}

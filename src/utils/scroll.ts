import type Lenis from 'lenis'

let lenis: Lenis | null = null
export const setLenis = (l: Lenis | null) => (lenis = l)
export const getLenis = () => lenis

export function scrollToId(id: string, opts: { immediate?: boolean; offset?: number } = {}) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenis) lenis.scrollTo(el, { offset: opts.offset ?? 0, immediate: opts.immediate, duration: opts.immediate ? 0 : 1.8 })
  else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + (opts.offset ?? 0), behavior: opts.immediate ? 'auto' : 'smooth' })
}

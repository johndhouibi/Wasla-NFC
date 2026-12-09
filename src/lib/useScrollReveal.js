import { useEffect } from 'react'

// Gives every animated element its own "I am on screen now" moment.
// On a phone the cards are stacked far below each other, so each one has to
// start its animation when IT reaches the screen, not when its section does.
export default function useScrollReveal(deps = []) {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll('.stagger, .line-draw, .arc-draw'))
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in-view'))
      return
    }

    // drawings sit partly outside their panel, so we watch the panel itself
    const groups = new Map()
    els.forEach((el) => {
      const target = el.classList.contains('arc-draw') ? el.closest('svg')?.parentElement || el : el
      if (!groups.has(target)) groups.set(target, [])
      groups.get(target).push(el)
    })

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          groups.get(entry.target)?.forEach((el) => el.classList.add('in-view'))
          io.unobserve(entry.target)
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    )
    groups.forEach((_, target) => io.observe(target))
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

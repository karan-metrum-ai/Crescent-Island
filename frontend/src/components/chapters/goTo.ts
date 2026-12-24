/* Copyright (c) 2026 Metrum AI. All rights reserved. */
const isStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const px = (value: string) => parseFloat(value) || 0

/** Where the page stops when it jumps to an element, with the header and the element's own margin counted. */
export function stopOf(element: HTMLElement) {
  const header = px(getComputedStyle(document.documentElement).scrollPaddingTop)
  const top = element.getBoundingClientRect().top + window.scrollY - header - px(getComputedStyle(element).scrollMarginTop)
  return Math.round(Math.min(Math.max(0, top), document.documentElement.scrollHeight - window.innerHeight))
}

export const scrollToY = (top: number) => window.scrollTo({ top, behavior: isStill() ? 'auto' : 'smooth' })

/** Moves keyboard and screen-reader focus to an element's heading without scrolling. */
export function focusHeading(element: ParentNode) {
  const heading = element.querySelector<HTMLElement>('h1, h2')
  if (!heading) return
  heading.tabIndex = -1
  heading.focus({ preventScroll: true })
}

export function goTo(element: HTMLElement) {
  scrollToY(stopOf(element))
  focusHeading(element)
}

/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { useEffect, useState } from 'react'
import { goTo, focusHeading, scrollToY, stopOf } from './goTo'
import styles from './Chapters.module.css'

interface Chapter {
  title: string
  element: HTMLElement
}

const isTyping = (target: EventTarget | null) => target instanceof HTMLElement && !!target.closest('input, textarea, select, [role="radiogroup"], [role="tablist"]')

/** Every place a presenter stops: the start of each chapter, then on through any that is taller than the screen. */
function stopsOf(chapters: Chapter[]) {
  const root = getComputedStyle(document.documentElement)
  // The part of the window that the bar at the foot does not cover.
  const view = window.innerHeight - (parseFloat(root.scrollPaddingBottom) || 0)
  const page = (view - (parseFloat(root.scrollPaddingTop) || 0)) * 0.75
  return chapters.flatMap(({ element }) => {
    const start = stopOf(element)
    const box = element.getBoundingClientRect()
    const end = Math.min(box.bottom + window.scrollY - parseFloat(getComputedStyle(element).paddingBottom) + 24 - view, document.documentElement.scrollHeight - view)
    const stops = [{ y: start, element }]
    // A few hidden pixels are not worth a stop of their own.
    for (let y = start; end - y > 60; ) stops.push({ y: (y = Math.round(Math.min(y + page, end))), element })
    return stops
  })
}

/**
 * A contents list in the side bar, one entry per [data-chapter] on the page. The left and right arrow keys, or a
 * presenter's clicker (Page Up and Page Down), step through the page without skipping anything.
 */
export function Chapters() {
  const [chapters, setChapters] = useState<Chapter[]>([])
  const [active, setActive] = useState(0)

  useEffect(() => {
    const found = [...document.querySelectorAll<HTMLElement>('[data-chapter]')].map((element) => ({ title: element.dataset.chapter ?? '', element }))
    // Where a step in progress will end, so quick presses add up instead of restarting.
    let goal: number | undefined
    let settle = 0
    const update = () => {
      clearTimeout(settle)
      settle = window.setTimeout(() => (goal = undefined), 160)
      const line = window.innerHeight * 0.45
      setActive(Math.max(0, found.filter(({ element }) => element.getBoundingClientRect().top <= line).length - 1))
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || isTyping(event.target)) return
      const by = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[event.key]
      if (!by) return
      const from = goal ?? window.scrollY
      const stops = stopsOf(found)
      const next = by > 0 ? stops.find(({ y }) => y > from + 4) : stops.findLast(({ y }) => y < from - 4)
      if (!next) return
      event.preventDefault()
      goal = next.y
      scrollToY(next.y)
      focusHeading(next.element)
    }
    const first = requestAnimationFrame(() => {
      setChapters(found)
      update()
    })
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    window.addEventListener('keydown', onKey)
    return () => {
      cancelAnimationFrame(first)
      clearTimeout(settle)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  return (
    <nav className={styles.rail} aria-label="Chapters">
      {chapters.map(({ title, element }, i) => (
        <button key={title} type="button" title={title} aria-current={i === active ? 'step' : undefined} onClick={() => goTo(element)}>
          <span>{title}</span>
        </button>
      ))}
    </nav>
  )
}

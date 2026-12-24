/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { useEffect, useState } from 'react'
import styles from './Chapters.module.css'

interface Chapter {
  title: string
  element: HTMLElement
}

const isTyping = (target: EventTarget | null) => target instanceof HTMLElement && !!target.closest('input, textarea, select, [role="radiogroup"], [role="tablist"]')

/**
 * Dots down the right side, one per [data-chapter] on the page. The left and right arrow keys, or a
 * presenter's clicker (Page Up and Page Down), move between chapters.
 */
export function Chapters() {
  const [chapters, setChapters] = useState<Chapter[]>([])
  const [active, setActive] = useState(0)

  useEffect(() => {
    const found = [...document.querySelectorAll<HTMLElement>('[data-chapter]')].map((element) => ({ title: element.dataset.chapter ?? '', element }))
    let current = 0
    const update = () => {
      const line = window.innerHeight * 0.45
      const passed = found.filter(({ element }) => element.getBoundingClientRect().top <= line).length
      current = Math.max(0, passed - 1)
      setActive(current)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || isTyping(event.target)) return
      const by = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[event.key]
      if (!by) return
      const next = found[current + by]
      if (!next) return
      event.preventDefault()
      goTo(next.element)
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
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  return (
    <nav className={styles.rail} aria-label="Chapters">
      {chapters.map(({ title, element }, i) => (
        <button key={title} type="button" aria-current={i === active ? 'step' : undefined} onClick={() => goTo(element)}>
          <span>{title}</span>
        </button>
      ))}
    </nav>
  )
}

function goTo(element: HTMLElement) {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  element.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' })
}

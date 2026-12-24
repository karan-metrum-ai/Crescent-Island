/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { useEffect, useRef, useState } from 'react'

/** Whether an element is on screen. The margin shrinks or grows the area that counts. */
export function useInView<T extends Element>(rootMargin = '0px') {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [rootMargin])
  return [ref, inView] as const
}

/** True from the first time an element comes on screen, so a reveal plays once. */
export function useSeen<T extends Element>(rootMargin = '0px') {
  const [ref, inView] = useInView<T>(rootMargin)
  const [seen, setSeen] = useState(false)
  if (inView && !seen) setSeen(true)
  return [ref, seen] as const
}

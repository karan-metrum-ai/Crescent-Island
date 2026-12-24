/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { Component, Suspense, useEffect, useState, type ReactNode } from 'react'
import { useInView } from '../../hooks/useInView'
import styles from './Lazy3D.module.css'

class Fallback extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? <p className={styles.note}>The 3D model could not be shown in this browser.</p> : this.props.children
  }
}

/** Long enough for the scene on screen to load first. */
const HEAD_START = 2500
const whenIdle = (run: () => void) => {
  let idle = 0
  // Safari has no requestIdleCallback.
  const timer = setTimeout(() => ('requestIdleCallback' in window ? (idle = requestIdleCallback(run, { timeout: 4000 })) : run()), HEAD_START)
  return () => {
    clearTimeout(timer)
    if (idle) cancelIdleCallback(idle)
  }
}

/**
 * Loads a 3D scene when it is near the screen or the browser has nothing else to do, so scrolling never
 * waits for one. It then stays: scenes draw only on change, and one that is off screen costs no frames.
 */
export function Lazy3D({ label, className = '', children }: { label: string; className?: string; children: ReactNode }) {
  const [ref, near] = useInView<HTMLDivElement>('60% 0px')
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (ready) return
    const start = () => setReady(true)
    if (!near) return whenIdle(start)
    const frame = requestAnimationFrame(start)
    return () => cancelAnimationFrame(frame)
  }, [near, ready])
  return (
    <div ref={ref} role="img" aria-label={label} className={`${styles.stage} ${className}`}>
      {ready && (
        <Fallback>
          <Suspense fallback={null}>{children}</Suspense>
        </Fallback>
      )}
    </div>
  )
}

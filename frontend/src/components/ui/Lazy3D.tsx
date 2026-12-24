/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { Component, Suspense, type ReactNode } from 'react'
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

/** Loads a 3D scene when it is about to scroll into view and removes it once it is far away. */
export function Lazy3D({ label, className = '', children }: { label: string; className?: string; children: ReactNode }) {
  const [ref, near] = useInView<HTMLDivElement>('60% 0px')
  return (
    <div ref={ref} role="img" aria-label={label} className={`${styles.stage} ${className}`}>
      {near && (
        <Fallback>
          <Suspense fallback={null}>{children}</Suspense>
        </Fallback>
      )}
    </div>
  )
}

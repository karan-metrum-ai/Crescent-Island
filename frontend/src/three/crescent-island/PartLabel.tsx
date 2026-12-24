/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { Html } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { useEffect, type CSSProperties } from 'react'
import type { Triple } from './parts'
import styles from './PartLabel.module.css'

/**
 * A name tied to a point on a model by a leader line. `rise` sets how long the line is: negative hangs
 * the name below. `side` puts the whole name to one side of the line, to keep neighbours apart.
 */
export function PartLabel({ label, at, rise, side }: { label: { n?: number; name: string; detail?: string }; at: Triple; rise: number; side?: 'left' | 'right' }) {
  // The canvas draws on demand, so ask for the frame that places a new label.
  const invalidate = useThree((state) => state.invalidate)
  useEffect(() => invalidate(), [invalidate])
  return (
    <Html position={[at[0], at[1], at[2]]} zIndexRange={[2, 1]} style={{ pointerEvents: 'none' }}>
      <div className={styles.label} data-numbered={label.n !== undefined || undefined} data-below={rise < 0 || undefined} data-side={side} style={{ '--rise': `${Math.abs(rise)}px` } as CSSProperties}>
        <span className={styles.tag}>
          {label.n !== undefined && <b>{label.n}</b>}
          <strong>{label.name}</strong>
          {label.detail && <span>{label.detail}</span>}
        </span>
      </div>
    </Html>
  )
}

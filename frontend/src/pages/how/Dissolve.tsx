/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import type { CSSProperties } from 'react'
import styles from './Dissolve.module.css'

const COLS = 20
const ROWS = 12
// A fixed scatter: 97 shares no factor with 240, so every block gets its own turn.
const BLOCKS = Array.from({ length: COLS * ROWS }, (_, i) => (i * 97) % (COLS * ROWS))

/** Pixel-block dissolve. Mount it with a new key: it covers the frame, then clears block by block. */
export function Dissolve() {
  return (
    <div className={styles.blocks} style={{ '--cols': COLS, '--rows': ROWS } as CSSProperties} aria-hidden="true">
      {BLOCKS.map((turn, i) => (
        <span key={i} style={{ animationDelay: `${turn * 2}ms` }} />
      ))}
    </div>
  )
}

/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import type { ReactNode } from 'react'

/** The one frame every line icon is drawn in. Its size comes from the styles around it. */
export const glyph = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
)

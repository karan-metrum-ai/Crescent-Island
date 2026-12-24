/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import type { Triple } from '../solids'
import { BOARD, CARD, CPU, FAN_X, FAN_Z, FLOOR, LID_FRONT, MEMORY_X, MEMORY_Z, TOP } from './layout'
import type { ServerView } from './views'

interface ServerLabel {
  name: string
  detail?: string
  at: Triple
  /** Length of the leader line in pixels. Negative hangs the name below the part. */
  rise: number
  side?: 'left' | 'right'
}

const XEON = { name: 'Intel Xeon 7', detail: '192 cores' }
const ISLAND = { name: 'Intel Crescent Island', detail: '160 GB LPDDR5X' }
const cpu: Triple = [CPU.x, BOARD.y + 6.7, CPU.z]
const card: Triple = [CARD.x, 4, CARD.z]
/** The outer bank of memory slots, left of the processor. */
const memory: Triple = [Math.min(...MEMORY_X) + 2, BOARD.y + 3.4, MEMORY_Z + 4]
const fans: Triple = [FAN_X[4], FLOOR + 7.4, FAN_Z]
/** The top of the black duct that feeds the card with air. */
const duct: Triple = [14.6, 3.8, 1]

/** What each shot names. The front view keeps its lid on, so it names nothing. */
export const SERVER_LABELS: Record<ServerView, ServerLabel[]> = {
  front: [],
  open: [
    { ...XEON, at: cpu, rise: 120, side: 'left' },
    { ...ISLAND, at: card, rise: 60, side: 'right' },
    { name: 'Memory', at: memory, rise: 60, side: 'left' },
    { name: 'Cooling fans', at: fans, rise: -40, side: 'right' },
    { name: 'Drive bays', at: [-6, TOP, (LID_FRONT + 36) / 2], rise: -50, side: 'left' },
  ],
  xeon: [
    { ...XEON, at: cpu, rise: 110, side: 'right' },
    { name: 'DDR5 memory', at: memory, rise: 80, side: 'left' },
    { name: 'Cooling fans', at: [FAN_X[3], FLOOR + 7.4, FAN_Z], rise: -40, side: 'right' },
  ],
  gpu: [
    { ...ISLAND, at: card, rise: 44, side: 'right' },
    { name: 'Air duct', at: duct, rise: -50, side: 'right' },
  ],
}

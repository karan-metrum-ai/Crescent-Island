/* Copyright (c) 2026 Metrum AI. All rights reserved. */
export type ServerView = 'front' | 'open' | 'xeon' | 'gpu'

interface Shot {
  /** Direction from the target to the camera. */
  from: readonly [number, number, number]
  target: readonly [number, number, number]
  /** Width and height, in centimetres, that must stay visible. */
  fit: readonly [number, number]
}

export const SHOTS: Record<ServerView, Shot> = {
  front: { from: [-0.42, 0.36, 1], target: [0, -3, 8], fit: [76, 37] },
  open: { from: [-0.5, 1.15, 1], target: [5, 0, 2.5], fit: [90, 70] },
  xeon: { from: [-0.3, 1.2, 0.8], target: [-5, 0, -1], fit: [46, 36] },
  gpu: { from: [-0.8, 1.2, 0.36], target: [9, 1, -21], fit: [50, 38] },
}

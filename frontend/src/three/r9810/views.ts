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
  front: { from: [-0.42, 0.36, 1], target: [0, -3, 8], fit: [70, 37] },
  open: { from: [-0.62, 1.05, 1], target: [0, 0, 0], fit: [90, 68] },
  xeon: { from: [-0.42, 1.15, 0.9], target: [2, 0, 2], fit: [54, 42] },
  gpu: { from: [-0.85, 1.2, 0.62], target: [-2, 0, -20], fit: [58, 44] },
}

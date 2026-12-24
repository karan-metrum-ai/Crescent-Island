/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { SRGBColorSpace, TextureLoader, type Texture } from 'three'
import type { Box } from '../crescent-island/parts'

/*
 * An illustration, not a product drawing. Dell describes the PowerEdge R9810 as a single-socket 2U
 * server; no public picture of it was found (December 2026). The inside follows a common 2U layout.
 * Units are centimetres. x is left to right, y is up, the front faces +z.
 */
export const W = 43.4
export const H = 8.7
export const D = 74
export const FRONT = D / 2
export const REAR = -D / 2
export const FLOOR = -H / 2 + 0.3
export const TOP = H / 2
export const LID_FRONT = 26

const range = (count: number) => Array.from({ length: count }, (_, i) => i)

export const CPU_Z = 3
export const CPU_FINS: Box[] = range(34).map((i) => ({ at: [-4.6 + i * 0.279, FLOOR + 3.7, CPU_Z], size: [0.09, 4.6, 11] }))
export const HEAT_PIPES: Box[] = range(4).map((i) => ({ at: [0, FLOOR + 2 + i * 1.05, CPU_Z - 5.62], size: [8.2, 0.42, 0.3] }))

const DIMM_X = range(8).flatMap((i) => [7 + i * 0.95, -7 - i * 0.95])
export const DIMMS: Box[] = DIMM_X.map((x) => ({ at: [x, FLOOR + 2, CPU_Z], size: [0.34, 3, 13.3] }))
export const DIMM_SLOTS: Box[] = DIMM_X.map((x) => ({ at: [x, FLOOR + 0.35, CPU_Z], size: [0.6, 0.7, 14.4] }))
export const DIMM_LATCHES: Box[] = DIMM_X.flatMap((x) => [-7.3, 7.3].map((z): Box => ({ at: [x, FLOOR + 1, CPU_Z + z], size: [0.5, 1.4, 0.5] })))
export const DIMM_CHIPS: Box[] = DIMM_X.flatMap((x) => range(9).map((i): Box => ({ at: [x, FLOOR + 2.05, CPU_Z - 5.4 + i * 1.35], size: [0.46, 1.5, 0.95] })))

export const FAN_Z = 18
const FAN_X = range(6).map((i) => -17.75 + i * 7.1)
export const FANS: Box[] = FAN_X.map((x) => ({ at: [x, FLOOR + 3.7, FAN_Z], size: [6.6, 7, 5.4] }))
export const FAN_TABS: Box[] = FAN_X.map((x) => ({ at: [x, FLOOR + 7.35, FAN_Z - 1.2], size: [1.9, 0.35, 1.5] }))
export const FAN_GRILLES: Box[] = FAN_X.flatMap((x) => range(7).map((i): Box => ({ at: [x, FLOOR + 1.3 + i * 0.8, FAN_Z - 2.75], size: [5.4, 0.16, 0.12] })))
export const FAN_WALLS: Box[] = [...FAN_X.map((x) => x - 3.55), FAN_X[5] + 3.55].map((x) => ({ at: [x, FLOOR + 3.7, FAN_Z], size: [0.18, 7.2, 6] }))

export const CARD_X = -6
export const CARD_Z = -21.5

export const POWER_X = [-17.3, 17.3]
export const POWER_FINS: Box[] = POWER_X.flatMap((x) => range(9).map((i): Box => ({ at: [x, FLOOR + 4.86, -33.5 + i * 0.9], size: [5, 0.05, 0.36] })))

/** Small parts on the main board. The pattern is fixed, so it looks the same every time. */
export const BOARD_PARTS: Box[] = range(150)
  .map((i): Box => {
    const x = ((i * 7.31) % 38) - 19
    const z = 12 - ((i * 11.73) % 46)
    return { at: [x, FLOOR + 0.22, z], size: [0.35 + (i % 3) * 0.25, 0.3, 0.3 + (i % 4) * 0.18] }
  })
export const CHOKES: Box[] = range(9).flatMap((i) => [11.6, -5.9].map((z): Box => ({ at: [-4.4 + i * 1.1, FLOOR + 0.55, z], size: [0.85, 0.9, 0.85] })))

export const LID_VENTS: Box[] = range(36).flatMap((i) => range(4).map((j): Box => ({ at: [-19.2 + i * 1.1, TOP + 0.03, 23.6 - j * 1.1], size: [0.62, 0.04, 0.62], turn: 0 })))

// The front: 24 slim drives behind a bezel of five open hexagons.
const BEZEL_W = 40
const BEZEL_H = 8.1
export const DRIVES: Box[] = range(24).map((i) => ({ at: [-19 + i * 1.652, 0, FRONT - 0.3], size: [1.44, 7.3, 0.7] }))
export const DRIVE_HANDLES: Box[] = range(24).map((i) => ({ at: [-19 + i * 1.652, -0.9, FRONT + 0.1], size: [0.9, 4.8, 0.16] }))
export const DRIVE_LIGHTS: Box[] = range(24).map((i) => ({ at: [-19 + i * 1.652, 2.9, FRONT + 0.1], size: [0.24, 0.24, 0.12] }))

export const BEZEL: Box[] = (() => {
  const pitch = BEZEL_W / 5
  const a = pitch * 0.4
  const b = pitch * 0.24
  const y = BEZEL_H * 0.44
  const bars: Box[] = []
  const bar = (x1: number, y1: number, x2: number, y2: number) =>
    bars.push({ at: [(x1 + x2) / 2, (y1 + y2) / 2, FRONT + 1], size: [Math.hypot(x2 - x1, y2 - y1) + 0.5, 0.6, 0.5], turn: Math.atan2(y2 - y1, x2 - x1) })
  range(5).forEach((i) => {
    const x = (i - 2) * pitch
    const ring = [[x - a, 0], [x - b, y], [x + b, y], [x + a, 0], [x + b, -y], [x - b, -y]]
    ring.forEach(([px, py], k) => {
      const [nx, ny] = ring[(k + 1) % 6]
      bar(px, py, nx, ny)
    })
    bar(x + a, 0, x + pitch - a, 0)
  })
  bar(-BEZEL_W / 2, 0, -2 * pitch - a, 0)
  return bars.filter(({ at: [x] }) => Math.abs(x) < BEZEL_W / 2)
})()
export const BEZEL_FRAME: Box[] = [
  { at: [0, BEZEL_H / 2, FRONT + 1], size: [BEZEL_W + 0.6, 0.4, 0.7] },
  { at: [0, -BEZEL_H / 2, FRONT + 1], size: [BEZEL_W + 0.6, 0.4, 0.7] },
  { at: [-BEZEL_W / 2 - 0.2, 0, FRONT + 1], size: [0.4, BEZEL_H, 0.7] },
  { at: [BEZEL_W / 2 + 0.2, 0, FRONT + 1], size: [0.4, BEZEL_H, 0.7] },
]

let wordmark: Promise<Texture> | undefined
export const loadWordmark = () =>
  (wordmark ??= new TextureLoader().loadAsync(`${import.meta.env.BASE_URL}brand/dell-wordmark-white.png`).then((texture) => {
    texture.colorSpace = SRGBColorSpace
    texture.anisotropy = 8
    return texture
  }))

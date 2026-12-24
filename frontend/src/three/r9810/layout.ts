/* Copyright (c) 2026 Metrum AI. All rights reserved. */
/*
 * Where things sit in the server, in centimetres. x is left to right, y is up, the front faces +z.
 *
 * No public picture of the PowerEdge R9810 was found (December 2026), so this is an illustration built
 * from Dell's closest published machines:
 *   front     PowerEdge R9815, its single-socket 2U sibling of the same generation
 *   inside    PowerEdge R7715, single-socket 2U (photos: StorageReview, April 2025)
 *   details   PowerEdge R770AP, Intel 2U (photos: ServeTheHome, November 2026)
 */
export const W = 43.4
export const H = 8.7
export const FRONT = 38
export const REAR = -38
export const TOP = H / 2
export const FLOOR = -H / 2 + 0.25
/** The drive cover stays on. The lid behind it comes off. */
export const LID_FRONT = 18

export const BOARD = { x: 0, z: -14, w: 41, d: 46, y: FLOOR + 0.5 }

// One processor, off centre as on the R7715, with eight memory slots on each side.
export const CPU = { x: -6, z: -1.2 }
export const MEMORY_Z = -2
export const MEMORY_X = [...Array(8).keys()].flatMap((i) => [-0.75 + i * 0.98, -11.25 - i * 0.98])

export const FAN_Z = 11.7
export const FAN_X = [...Array(6).keys()].map((i) => -17.6 + i * 7.04)

/** Power supplies fill the lower rear corners. The card lies above the right-hand one. */
export const POWER = { x: 17.6, z: -28.6, w: 7, h: 3.8, d: 18.6 }
export const CARD = { x: 13.5, y: 2.05, z: REAR + 15.45 }

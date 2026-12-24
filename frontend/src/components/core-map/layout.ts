/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import type { CSSProperties } from 'react'
import type { NodeId } from '../../content/deck'

export type Spot = readonly [number, number]
export interface Layout {
  size: Spot
  at: Record<NodeId, Spot>
}
export const WIDE: Layout = {
  size: [1000, 400],
  at: { phones: [70, 325], tower: [250, 325], amf: [420, 50], ausf: [670, 50], udm: [925, 50], smf: [670, 188], upf: [670, 325], internet: [925, 325] },
}
export const TALL: Layout = {
  size: [350, 560],
  at: { phones: [58, 64], tower: [58, 206], amf: [175, 206], ausf: [292, 206], udm: [292, 64], smf: [175, 348], upf: [58, 348], internet: [58, 490] },
}
/** A node's place in both layouts, as CSS variables. */
export const placeOf = (id: NodeId) =>
  ({
    '--wx': WIDE.at[id][0] / WIDE.size[0], '--wy': WIDE.at[id][1] / WIDE.size[1],
    '--tx': TALL.at[id][0] / TALL.size[0], '--ty': TALL.at[id][1] / TALL.size[1],
  }) as CSSProperties

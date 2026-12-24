/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { ExtrudeGeometry, Path, Shape } from 'three'

type Point = readonly [number, number]

export const BEZEL = { w: 40.4, h: 8.3 }
const FRAME = 0.62
const HALF_BAR = 0.24

/** Keeps the part of a convex outline that lies on the inner side of each edge, moved in by `by`. */
function inset(points: Point[], by: number): Point[] {
  let kept = points
  points.forEach(([x1, y1], i) => {
    const [x2, y2] = points[(i + 1) % points.length]
    const length = Math.hypot(x2 - x1, y2 - y1)
    const side = ([x, y]: Point) => ((x2 - x1) * (y - y1) - (y2 - y1) * (x - x1)) / length - by
    kept = kept.flatMap((a, j) => {
      const b = kept[(j + 1) % kept.length]
      const [da, db] = [side(a), side(b)]
      const cross: Point = [a[0] + ((b[0] - a[0]) * da) / (da - db), a[1] + ((b[1] - a[1]) * da) / (da - db)]
      return da >= 0 ? (db >= 0 ? [a] : [a, cross]) : db >= 0 ? [cross] : []
    })
  })
  return kept
}

function rounded(points: Point[], radius: number) {
  const path = new Path()
  points.forEach(([x, y], i) => {
    const [px, py] = points[(i + points.length - 1) % points.length]
    const [nx, ny] = points[(i + 1) % points.length]
    const before = Math.hypot(px - x, py - y)
    const after = Math.hypot(nx - x, ny - y)
    const r = Math.min(radius, before / 2.2, after / 2.2)
    const from: Point = [x + ((px - x) * r) / before, y + ((py - y) * r) / before]
    if (i) path.lineTo(...from)
    else path.moveTo(...from)
    path.quadraticCurveTo(x, y, x + ((nx - x) * r) / after, y + ((ny - y) * r) / after)
  })
  path.closePath()
  return path
}

/**
 * The hexagon bezel as one piece of metal with holes: five whole hexagons across the middle, with part
 * cells above, below and between them. Proportions are read from Dell's R9815 and R7715 pictures.
 */
export function bezelGeometry() {
  const { w, h } = BEZEL
  const shape = new Shape()
  const [x, y] = [w / 2, h / 2]
  shape.moveTo(-x + 0.3, -y).lineTo(x - 0.3, -y).quadraticCurveTo(x, -y, x, -y + 0.3).lineTo(x, y - 0.3).quadraticCurveTo(x, y, x - 0.3, y)
  shape.lineTo(-x + 0.3, y).quadraticCurveTo(-x, y, -x, y - 0.3).lineTo(-x, -y + 0.3).quadraticCurveTo(-x, -y, -x + 0.3, -y)

  const right = x - FRAME
  const top = y - FRAME + HALF_BAR
  const pitch = (w - 2 * FRAME) / 5.5
  const a = pitch * 0.3
  const b = pitch * 0.145
  const mid = top * 0.54
  const lean = ((a - b) * (top - mid)) / mid
  const cells: Point[][] = []
  for (let i = -2; i <= 2; i++) {
    const c = i * pitch
    cells.push([[c + a, 0], [c + b, mid], [c - b, mid], [c - a, 0], [c - b, -mid], [c + b, -mid]])
    cells.push([[c - b, mid], [c + b, mid], [c + b + lean, top], [c - b - lean, top]])
    cells.push([[c - b - lean, -top], [c + b + lean, -top], [c + b, -mid], [c - b, -mid]])
  }
  for (let i = -3; i <= 2; i++) {
    const l = i * pitch
    const r = l + pitch
    // The outer cells run into the frame instead of another hexagon.
    const left: Point[] = i === -3 ? [[-right - HALF_BAR, top], [-right - HALF_BAR, 0]] : [[l + b + lean, top], [l + b, mid], [l + a, 0]]
    const other: Point[] = i === 2 ? [[right + HALF_BAR, 0], [right + HALF_BAR, top]] : [[r - a, 0], [r - b, mid], [r - b - lean, top]]
    const upper = [...left, ...other]
    cells.push(upper, upper.map(([px, py]) => [px, -py] as const).toReversed())
  }
  shape.holes.push(...cells.map((cell) => rounded(inset(cell, HALF_BAR), 0.42)))
  return new ExtrudeGeometry(shape, { depth: 0.7, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.12, bevelOffset: -0.07, bevelSegments: 3, curveSegments: 4 })
}

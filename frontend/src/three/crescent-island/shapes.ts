/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { ExtrudeGeometry, Path, Shape } from 'three'

// Units are centimetres. x runs along the card from the bracket, y is up, z faces the viewer.
// Proportions follow Intel's published D270 render. Intel has not published dimensions,
// so the size is the standard full-length, double-wide PCIe envelope.
export const LENGTH = 26.7
export const PCB_FRONT = 0.16
export const SHROUD_FRONT = 3.7

type Points = ReadonlyArray<readonly [number, number]>

const TOP_EDGE: Points = [
  [0, 11], [8.9, 11], [8.95, 10.85], [16, 10.8], [16.05, 10.45],
  [20.4, 10.35], [20.9, 10.72], [23.4, 10.75], [23.5, 11], [LENGTH, 11],
]
const BOTTOM_EDGE: Points = [
  [LENGTH, 1.05], [17.95, 1.05], [17.55, 1.3], [16.6, 1.3], [16.2, 0.9], [0, 0.9],
]

const shapeOf = (points: Points) => {
  const shape = new Shape()
  points.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)))
  return shape.closePath() as Shape
}
const holeOf = (points: Points) => {
  const path = new Path()
  points.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)))
  path.closePath()
  return path
}
const roundHole = (x: number, y: number, r: number) => {
  const path = new Path()
  path.absarc(x, y, r, 0, Math.PI * 2, true)
  return path
}
const extrude = (shape: Shape, depth: number, bevel = 0) =>
  new ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelOffset: -bevel,
    bevelSegments: 2,
    curveSegments: 24,
  })

const offsetY = (points: Points, by: number): Points => points.map(([x, y]) => [x, y + by] as const)

export const shroudFace = extrude(shapeOf([...TOP_EDGE, ...BOTTOM_EDGE]), 0.12, 0.05)

const WALL_DEPTH = SHROUD_FRONT - PCB_FRONT - 0.3
export const shroudTop = extrude(shapeOf([...TOP_EDGE, ...offsetY(TOP_EDGE, -0.14).toReversed()]), WALL_DEPTH)
export const shroudBottom = extrude(
  shapeOf([...BOTTOM_EDGE, ...offsetY(BOTTOM_EDGE, 0.14).toReversed()]),
  WALL_DEPTH,
)

// The board steps down to the PCIe x16 edge connector.
const board = shapeOf([
  [0, 1], [4.6, 1], [4.6, 0.55], [5.6, 0.55], [5.6, 1], [6.1, 1], [6.1, 0], [7.25, 0], [7.25, 0.7],
  [7.45, 0.7], [7.45, 0], [14.9, 0], [14.9, 1], [15.5, 1], [15.5, 0.45], [16.3, 0.7], [16.6, 1.2],
  [LENGTH, 1.2], [LENGTH, 10.95], [0, 10.95],
])
board.holes.push(
  ...([[0.7, 10.3], [6.3, 10.3], [15.1, 10.3], [20.2, 10.3], [25.9, 10.3], [6.3, 1.9], [15.1, 1.9], [25.9, 2]] as const).map(
    ([x, y]) => roundHole(x, y, 0.17),
  ),
)
export const boardGeometry = extrude(board, PCB_FRONT)

// Drawn as (z, y) and turned to face the I/O end.
const bracket = shapeOf([
  [-0.7, 11.2], [3.9, 11.2], [3.9, 0.9], [3.65, 0.4], [3.65, -1], [3.35, -1.3], [2.75, -1.3], [2.5, -0.9],
  [2.4, -0.1], [2, 0.2], [1.6, -0.1], [1.5, -0.6], [1.25, -0.9], [0.7, -0.9], [0.35, -0.5], [0.3, 0.4], [-0.7, 1.4],
])
bracket.holes.push(holeOf([[0.35, 2.3], [0.85, 1.7], [3.35, 1.7], [3.35, 10.2], [0.35, 10.2]]))
export const bracketGeometry = extrude(bracket, 0.12)

// Drawn as (x, z) and laid flat: the screw tab on top of the bracket.
const tab = shapeOf([
  [0, -0.7], [-0.9, -0.7], [-1, -0.3], [-1.9, -0.5], [-2, 0.3], [-1.3, 0.5], [-1.3, 0.9], [-1.9, 1.1],
  [-1.9, 2.5], [-1.1, 2.7], [-1.1, 3], [-1.3, 3.2], [-1.2, 3.9], [0, 3.9],
])
tab.holes.push(roundHole(-0.85, 1.8, 0.2))
export const tabGeometry = extrude(tab, 0.12)

// The support plate that reaches the far end of a server riser.
const rear = shapeOf([
  [24.5, 10.9], [27.6, 10.9], [28.1, 11.15], [31.4, 11.15], [31.4, 4.1], [30.6, 3.8], [24.5, 3.8],
])
rear.holes.push(
  holeOf([[26.9, 10.4], [28.6, 10.4], [29.5, 9.6], [29.5, 7.5], [28.6, 6.7], [26.9, 6.7]]),
  holeOf([[26.9, 5.9], [29.4, 5.9], [29.4, 5.4], [26.9, 5.4]]),
  holeOf([[26.9, 4.9], [29.4, 4.9], [29.4, 4.4], [26.9, 4.4]]),
)
export const rearGeometry = extrude(rear, 0.12)

const rearEnd = shapeOf([[31, 11.5], [32.2, 11.5], [32.2, 3.8], [31, 3.8]])
rearEnd.holes.push(roundHole(31.7, 10.95, 0.17), roundHole(31.7, 4.35, 0.17))
export const rearEndGeometry = extrude(rearEnd, 0.3, 0.04)

// Metal frame around the chip, with one cut corner as in Intel's package picture.
const frame = shapeOf([[-3.1, -3.1], [2.5, -3.1], [3.1, -2.5], [3.1, 3.1], [-3.1, 3.1]])
frame.holes.push(holeOf([[-2.6, -2.6], [2.25, -2.6], [2.6, -2.25], [2.6, 2.6], [-2.6, 2.6]]))
export const frameGeometry = extrude(frame, 0.16, 0.03)

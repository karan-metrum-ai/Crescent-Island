/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import {
  CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Matrix4, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, Shape,
  TorusGeometry, TubeGeometry, Vector3, type BufferGeometry, type Material, type Texture,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { Pile, type Triple } from '../solids'
import { BEZEL, bezelGeometry } from './bezel'
import { BOARD, CARD, CPU, FAN_X, FAN_Z, FLOOR, FRONT, H, LID_FRONT, MEMORY_X, MEMORY_Z, POWER, REAR, TOP, W } from './layout'
import * as paint from './textures'

type Kind = 'steel' | 'silver' | 'plastic' | 'fins' | 'copper'
type Piece = [BufferGeometry, Material]

const range = (count: number) => Array.from({ length: count }, (_, i) => i)
const STEEL = '#aeb5bb'
const DARK = '#1c1e21'
const BLUE = '#3f86dc'
const ORANGE = '#e2661c'

const move = (x: number, y: number, z: number) => new Matrix4().makeTranslation(x, y, z)

/** A flat print lying on a surface, facing up. */
const flat = (w: number, d: number, at: Triple): BufferGeometry => new PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(...at)
const print = (map: Texture, roughness = 0.6) => new MeshStandardMaterial({ map, roughness, metalness: 0.05 })

/** Extrudes an outline drawn as [x, z] on the floor. */
function plate(points: readonly (readonly [number, number])[], y: number, thick: number) {
  const shape = new Shape()
  points.forEach(([x, z], i) => (i ? shape.lineTo(x, -z) : shape.moveTo(x, -z)))
  shape.closePath()
  return new ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, y, 0)
}

function materials() {
  const grain = paint.grain()
  const common = { vertexColors: true }
  return {
    steel: new MeshStandardMaterial({ ...common, metalness: 0.78, roughness: 0.62, roughnessMap: grain }),
    silver: new MeshStandardMaterial({ ...common, metalness: 0.62, roughness: 0.4 }),
    plastic: new MeshStandardMaterial({ ...common, metalness: 0, roughness: 0.62 }),
    fins: new MeshStandardMaterial({ ...common, metalness: 0.55, roughness: 0.48, map: paint.fins() }),
    copper: new MeshStandardMaterial({ ...common, metalness: 0.9, roughness: 0.32 }),
  } satisfies Record<Kind, Material>
}

function shell(p: Pile<Kind>) {
  p.box('steel', '#8b9298', [0, -H / 2 + 0.12, 0], [W, 0.24, FRONT - REAR])
  for (const side of [-1, 1]) {
    const x = side * (W / 2 - 0.08)
    p.box('steel', STEEL, [x, 0, 0], [0.16, H, FRONT - REAR - 0.02])
    // Folded top lip with its lid hooks, and the rail studs outside.
    p.box('steel', STEEL, [side * (W / 2 - 0.45), TOP - 0.32, (LID_FRONT + REAR) / 2], [0.7, 0.1, LID_FRONT - REAR - 1])
    for (const z of [10, -4, -18, -31]) p.box('steel', '#9aa1a7', [side * (W / 2 - 0.5), TOP - 0.55, z], [0.24, 0.5, 2.6], { r: 0.08 })
    for (const z of [27, 9, -12, -30]) p.add('plastic', '#131416', new CylinderGeometry(0.34, 0.34, 0.5, 20).rotateZ(Math.PI / 2), move(side * (W / 2 + 0.2), -0.4, z))
  }
  // Rear: a wall below, slot plates above, and a clear opening where the card's bracket sits.
  const wall = REAR + 0.1
  p.box('steel', STEEL, [-0.2, FLOOR + 1.95, wall], [27.4, 3.9, 0.14])
  p.box('steel', STEEL, [-7.3, 2.05, wall], [28.4, 4.0, 0.14])
  p.box('steel', STEEL, [21, 2.05, wall], [1.1, 4.0, 0.14])
  for (const x of [-20.4, -8.4, 7.6, 20.9]) {
    p.add('plastic', '#5f86d6', new CylinderGeometry(0.62, 0.62, 0.9, 24).rotateX(Math.PI / 2), move(x, 3, REAR - 0.5))
    p.add('silver', '#c9ced3', new CylinderGeometry(0.3, 0.3, 0.2, 16).rotateX(Math.PI / 2), move(x, 3, REAR - 1.02))
  }
  // Drive cover.
  p.box('steel', '#b9bfc4', [0, TOP - 0.1, (FRONT + LID_FRONT) / 2], [W, 0.2, FRONT - LID_FRONT], { r: 0.08 })
  p.box('steel', '#aab1b7', [0, TOP + 0.06, LID_FRONT + 1.7], [39, 0.12, 2.2], { r: 0.05 })
}

function front(p: Pile<Kind>) {
  p.box('plastic', '#0b0c0d', [0, 0, FRONT - 0.6], [W, H - 0.3, 0.6])
  for (const side of [-1, 1]) {
    // Rack ears, with the lighter latch on the outer half.
    p.box('silver', '#8d9296', [side * 21.4, 0, FRONT + 0.3], [2.1, H, 2.2], { r: 0.14 })
    p.box('silver', '#c3c7ca', [side * 23.3, 1.3, FRONT + 0.25], [1.75, H - 2.7, 2.5], { r: 0.16 })
    p.box('silver', '#d3d7da', [side * 23.3, -2.75, FRONT + 0.5], [1.85, 3.1, 2.4], { r: 0.2 })
  }
  for (const [y, h] of [[2.3, 1.15], [0.4, 0.9]]) p.box('plastic', '#0b0c0d', [-21.4, y, FRONT + 1.38], [0.56, h, 0.12], { r: 0.05 })
  p.box('plastic', '#0b0c0d', [21.4, 1.1, FRONT + 1.38], [0.46, 1.1, 0.12], { r: 0.05 })
  p.box('silver', '#b3b8bc', [21.4, -0.5, FRONT + 1.42], [0.9, 0.7, 0.16], { r: 0.06 })
  for (const y of [-1.4, -1.65, -1.9]) p.box('plastic', '#0b0c0d', [21.4, y, FRONT + 1.4], [0.7, 0.1, 0.08])
  p.add('silver', '#c9cccf', bezelGeometry(), move(0, 0, FRONT + 1.1))
  // The lock, upper left.
  const lock = [-15.6, 1.95] as const
  p.add('silver', '#e4e6e8', new CylinderGeometry(0.95, 1, 0.5, 40).rotateX(Math.PI / 2), move(...lock, FRONT + 2.1))
  p.add('silver', '#9a9fa3', new TorusGeometry(0.5, 0.09, 10, 36), move(...lock, FRONT + 2.36))
  p.box('plastic', '#25282b', [lock[0], lock[1] + 0.05, FRONT + 2.37], [0.12, 0.5, 0.06])
}

function fanRow(p: Pile<Kind>) {
  for (const z of [FAN_Z - 3.45, FAN_Z + 3.45]) p.box('steel', STEEL, [0, FLOOR + 7.35, z], [41.6, 0.5, 0.18])
  for (const side of [-1, 1]) p.box('plastic', BLUE, [side * 20.5, FLOOR + 7.45, FAN_Z], [1.4, 0.7, 5.4], { r: 0.15 })
  for (const x of FAN_X) {
    p.box('plastic', DARK, [x, FLOOR + 3.7, FAN_Z], [6.8, 7.1, 6.4], { r: 0.18 })
    p.box('plastic', ORANGE, [x - 1.5, FLOOR + 7.4, FAN_Z + 2.4], [2, 0.36, 0.8], { r: 0.1 })
    // Outlet: hub and guard, seen from behind.
    const z = FAN_Z - 3.24
    p.add('plastic', '#34383c', new TorusGeometry(2.85, 0.14, 6, 40), move(x, FLOOR + 3.7, z))
    p.add('plastic', '#2a2d31', new CylinderGeometry(1.15, 1.15, 0.2, 28).rotateX(Math.PI / 2), move(x, FLOOR + 3.7, z))
    for (const i of range(3)) p.box('plastic', '#34383c', [x, FLOOR + 3.7, z], [5.7, 0.2, 0.12], { turn: [0, 0, (i * Math.PI) / 3 + 0.3] })
  }
}

function processor(p: Pile<Kind>) {
  const { x, z } = CPU
  const base = BOARD.y
  const NICKEL = '#d6cfc2'
  p.box('plastic', DARK, [x, base + 0.25, z], [9.4, 0.5, 12.4], { r: 0.1 })
  p.box('silver', '#b8b1a5', [x, base + 0.7, z], [9, 0.4, 14.2], { r: 0.06 })
  // Two outer towers of stacked fins, each under a plate, joined to the middle block by heat pipes.
  for (const end of [-1, 1]) {
    const tz = z + end * 5.65
    p.box('fins', NICKEL, [x, base + 3.7, tz], [8.8, 5.4, 3.1], { fins: { axis: 1, pitch: 0.22 } })
    p.box('fins', NICKEL, [x, base + 3.7, z + end * 3.7], [4.6, 5.4, 1.1], { fins: { axis: 1, pitch: 0.22 } })
    p.add('silver', '#cbc5ba', plate(end > 0
      ? [[x - 4.5, tz - 1.6], [x - 2.4, tz - 1.6], [x - 2.4, tz - 2.6], [x + 2.4, tz - 2.6], [x + 2.4, tz - 1.6], [x + 4.5, tz - 1.6], [x + 4.5, tz + 1.65], [x - 4.5, tz + 1.65]]
      : [[x - 4.5, tz - 1.65], [x + 4.5, tz - 1.65], [x + 4.5, tz + 1.6], [x + 2.4, tz + 1.6], [x + 2.4, tz + 2.6], [x - 2.4, tz + 2.6], [x - 2.4, tz + 1.6], [x - 4.5, tz + 1.6]], base + 6.4, 0.14))
    for (const [px, pz] of [[-3.5, 0.5], [0, 0.7], [3.5, 0.5], [-1.4, -1.4], [1.4, -1.4]]) {
      p.add('copper', '#d98a5c', new CylinderGeometry(0.3, 0.3, 0.12, 20), move(x + px, base + 6.6, tz + end * pz))
    }
    for (const px of [-3.6, 3.6]) {
      const curve = new CatmullRomCurve3([[0, 1, 0], [0, 1.1, end * 1.4], [0, 2.4, end * 2.3], [0, 4.6, end * 2.4]].map(([dx, dy, dz]) => new Vector3(x + px + dx, base + dy, z + end * 1.8 + dz)))
      p.add('copper', '#c97c50', new TubeGeometry(curve, 18, 0.3, 10))
    }
  }
  p.box('fins', NICKEL, [x, base + 3.45, z], [7.4, 5, 6.2], { fins: { axis: 0, pitch: 0.24 } })
}

function memory(p: Pile<Kind>) {
  MEMORY_X.forEach((x, i) => {
    p.box('plastic', '#17191b', [x, BOARD.y + 0.35, MEMORY_Z], [0.62, 0.7, 14.2])
    for (const end of [-1, 1]) p.box('plastic', i % 4 < 2 ? '#e6e0c9' : '#202326', [x, BOARD.y + 1.05, MEMORY_Z + end * 7], [0.52, 1.7, 0.6], { r: 0.08 })
    p.box('plastic', '#1b7a50', [x, BOARD.y + 2.05, MEMORY_Z], [0.16, 3.1, 13.3])
    for (const j of range(10)) if (j !== 4 && j !== 5) p.box('plastic', '#111315', [x, BOARD.y + 2.15, MEMORY_Z - 5.85 + j * 1.3], [0.4, 1.9, 1])
    p.box('plastic', '#101214', [x, BOARD.y + 1.9, MEMORY_Z], [0.36, 1, 0.9])
    p.box('plastic', '#c9a24a', [x, BOARD.y + 3.3, MEMORY_Z], [0.2, 0.16, 1.6])
  })
}

/** Sleeved cable bundles from the drives, under the fans, to the board's blue-tabbed plugs. */
function cables(p: Pile<Kind>) {
  const plugs = [-17.6, -13.4, -9.6, 0.6, 3.6, 7.2]
  plugs.forEach((x, i) => {
    const z = 7.3 - (i % 2) * 0.5
    p.box('plastic', '#121416', [x, BOARD.y + 0.55, z], [2.6, 1.1, 1.2], { r: 0.1 })
    p.box('plastic', BLUE, [x, BOARD.y + 1.2, z], [1.5, 0.22, 1.3], { r: 0.08 })
    const start = x * 1.02 + (i % 2 ? 1.6 : -1.2)
    const curve = new CatmullRomCurve3([
      [start, 0.6, 18.4], [start, 0.7, 17], [start * 0.98, -1.2, 15.6], [x, -3, 12], [x, -2.9, 9], [x, BOARD.y + 0.9, z + 0.5],
    ].map((point) => new Vector3(...point)))
    p.add('plastic', '#17191b', new TubeGeometry(curve, 36, 0.42, 9))
    p.box('plastic', '#dfe2e4', [start, 0.68, 17.2], [1, 0.92, 0.7], { r: 0.2 })
  })
  // A loom runs along each side wall to the rear.
  for (const side of [-1, 1]) {
    const curve = new CatmullRomCurve3([[17, 0, 18], [19.6, 0.4, 16.4], [20.6, 0, 12], [20.5, -1.2, 4], [20.4, -1.6, -8]].map(([x, y, z]) => new Vector3(side * x, y, z)))
    p.add('plastic', '#17191b', new TubeGeometry(curve, 44, 0.5, 9))
  }
}

function rearBoard(p: Pile<Kind>) {
  const y = BOARD.y
  // Riser sockets in the open middle bay, with their guide posts.
  for (const x of [-6.2, -2, 2.2]) {
    p.box('plastic', '#121416', [x, y + 0.5, -17], [0.8, 1, 8.6], { r: 0.06 })
    p.box('copper', '#b98f3f', [x, y + 1.01, -17], [0.24, 0.02, 8])
    p.box('plastic', '#121416', [x, y + 0.45, -11.6], [0.8, 0.9, 1.7], { r: 0.06 })
  }
  for (const [x, z] of [[-4.1, -13], [0.1, -21], [5, -14]]) p.add('silver', '#ccd1d6', new CylinderGeometry(0.42, 0.5, 1.5, 20), move(x, y + 0.75, z))
  p.add('silver', '#c9cdd0', new CylinderGeometry(1, 1, 0.34, 32), move(5.4, y + 0.35, -18.6))
  // Management module and network card, each on its own board with blue latches.
  p.box('plastic', '#136044', [-3.8, y + 0.75, -30.6], [9.2, 0.18, 13.4])
  p.box('plastic', '#17191b', [-3.4, y + 1.1, -28.6], [3.2, 0.5, 3.2], { r: 0.08 })
  p.box('silver', '#b9bec3', [-3.4, y + 1.38, -28.6], [1.5, 0.08, 1.5])
  for (const [x, z, s] of [[-6.4, -26.6, 1.3], [-0.9, -31.4, 1.1], [-6.6, -32, 1.6]]) p.box('plastic', '#17191b', [x, y + 0.98, z], [s, 0.26, s])
  for (const x of [-6.6, -3.8, -1]) p.box('silver', '#a9afb4', [x, y + 1.3, -36.2], [2, 1.1, 2.6], { r: 0.06 })
  p.box('plastic', '#136044', [4.9, y + 0.75, -31], [6.6, 0.18, 12.6])
  p.box('fins', '#4a4e53', [4.9, y + 1.45, -31.6], [5.6, 1.2, 7.4], { fins: { axis: 0, pitch: 0.42 } })
  for (const x of [1.35, 8.35]) p.box('plastic', BLUE, [x, y + 1.35, -30], [0.55, 0.8, 8.4], { r: 0.12 })
  p.box('silver', '#a9afb4', [4.9, y + 1.4, -36.4], [5.4, 1.3, 2.4], { r: 0.06 })

  // Power supplies in the lower corners.
  for (const side of [-1, 1]) {
    p.box('steel', '#a4abb1', [side * POWER.x, FLOOR + POWER.h / 2 + 0.02, POWER.z], [POWER.w, POWER.h, POWER.d], { r: 0.12 })
    p.box('plastic', '#17191b', [side * (POWER.x - 0.4), FLOOR + 1.6, POWER.z + POWER.d / 2 + 1.7], [6.2, 2.9, 3.2], { r: 0.14 })
    p.box('plastic', ORANGE, [side * (POWER.x - 2.8), FLOOR + 1.6, REAR - 0.35], [0.5, 1.7, 1], { r: 0.1 })
  }

  // Left riser: a folded steel cage holding a network card above the power supply.
  const lid = [[-20.8, -37.7], [-9.3, -37.7], [-9.3, -14.6], [-11.4, -14.6], [-20.8, -20.2]] as const
  p.add('steel', '#b4bbc1', plate(lid, 3.86, 0.14))
  p.box('steel', STEEL, [-9.36, 1.6, -26.2], [0.14, 4.6, 23])
  p.box('plastic', '#136044', [-15, 1.5, -28.6], [10.6, 0.16, 17])
  p.box('silver', '#9da3a8', [-15, 2.1, -35.6], [7, 1.1, 4], { r: 0.06 })
  p.box('plastic', BLUE, [-9.9, 3.4, -13.9], [1.4, 0.5, 1.1], { r: 0.1 })
}

/** Right riser and the black duct that feeds the card with air. */
function cardBay(p: Pile<Kind>) {
  p.box('plastic', '#136044', [8.15, -0.15, -24], [0.18, 6.9, 19])
  p.box('plastic', '#121416', [8.75, CARD.y - 1.62, -29.6], [0.9, 0.86, 9.2], { r: 0.06 })
  p.box('steel', STEEL, [7.7, 0.15, -25.6], [0.14, 7.5, 24])
  p.box('steel', STEEL, [8.35, 4.0, -25.6], [1.4, 0.12, 24])
  p.box('steel', STEEL, [21.05, 4.0, -25.6], [0.5, 0.12, 24])
  p.box('plastic', BLUE, [8.4, 4.14, -14.4], [1.1, 0.16, 1.5], { r: 0.06 })

  // Power for the card, from the plug beside the supply.
  p.box('plastic', '#121416', [17.9, 1.2, -10.7], [2.4, 1, 1.5], { r: 0.1 })
  const lead = new CatmullRomCurve3([[17.9, 1.2, -10.2], [17.9, 1, -8.8], [17.2, -1, -8], [16.4, -2.2, -9.6], [15.8, -2.4, -12]].map((point) => new Vector3(...(point as [number, number, number]))))
  p.add('plastic', '#17191b', new TubeGeometry(lead, 40, 0.5, 10))
  p.box('plastic', '#17191b', [15, BOARD.y + 0.8, -10.8], [9.6, 1.6, 4.6], { r: 0.15 })
  for (const x of [12, 14, 16]) p.box('plastic', '#0a0b0c', [x, BOARD.y + 1.62, -10.8], [1.3, 0.06, 2.6])

  // Duct: tall at the fans, stepping down to the card's intake.
  const side = new Shape()
  ;([[8.1, FLOOR + 0.6], [8.1, 3.7], [3.6, 3.7], [-1.4, 3.1], [-6.4, 3.1], [-6.4, -0.4], [-0.4, -0.6], [0.4, FLOOR + 0.6]] as const).forEach(([z, y], i) => (i ? side.lineTo(-z, y) : side.moveTo(-z, y)))
  side.closePath()
  p.add('plastic', '#1f2124', new ExtrudeGeometry(side, { depth: 11.2, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 2 }).rotateY(Math.PI / 2), move(9, 0, 0))
  for (const i of range(5)) p.box('plastic', '#0a0b0c', [10.7 + i * 2, 3.83, 5.8], [1.2, 0.04, 1.6])
  for (const x of [9.6, 19.6]) p.box('plastic', '#2a2d31', [x, 3.4, -2.4], [0.24, 0.5, 7.4], { r: 0.05 })
}

function lidPile() {
  const p = new Pile<Kind>()
  const depth = LID_FRONT - REAR
  const middle = (LID_FRONT + REAR) / 2
  p.box('steel', '#c0c5ca', [0, TOP - 0.02, middle], [W + 0.1, 0.18, depth - 0.12], { r: 0.07 })
  for (const side of [-1, 1]) p.box('steel', '#c0c5ca', [side * (W / 2 + 0.06), TOP - 0.6, middle], [0.12, 1.2, depth - 0.12])
  // Recessed latch near the middle of the lid.
  p.box('steel', '#8e959b', [0, TOP + 0.075, 1.5], [5, 0.04, 3.6], { r: 0.015 })
  p.box('plastic', '#25282b', [0, TOP + 0.13, 0.5], [2.4, 0.1, 1.2], { r: 0.04 })
  p.box('silver', '#d5d9dc', [0, TOP + 0.13, 2.1], [3.6, 0.1, 1.5], { r: 0.04 })
  return p.merge()
}

export interface ServerParts {
  body: Piece[]
  lid: Piece[]
}

let built: ServerParts | undefined

/** Built once and shared by every server on the page. */
export function serverParts(): ServerParts {
  if (built) return built
  const kinds = materials()
  const outside = new Pile<Kind>()
  shell(outside)
  front(outside)
  // Light falls off towards the floor of the case.
  const inside = new Pile<Kind>((y) => 0.5 + 0.5 * Math.min(1, Math.max(0, (y - FLOOR) / 6.4)))
  fanRow(inside)
  processor(inside)
  memory(inside)
  cables(inside)
  rearBoard(inside)
  cardBay(inside)

  const feet = [
    [3, MEMORY_Z, 8.4, 14.8], [-14.7, MEMORY_Z, 8.4, 14.8], [15, -2, 12.6, 14], [15, -10.8, 9.8, 5], [-3.8, -30.6, 9, 13], [4.9, -31, 6.4, 12.4],
    [-6.2, -17, 1.4, 9], [-2, -17, 1.4, 9], [2.2, -17, 1.4, 9], [-15, -28, 13, 19], [15, -28, 14, 20],
  ] as const
  const glow = (color: string) => new MeshBasicMaterial({ color, toneMapped: false })
  const body: Piece[] = [
    ...[...outside.merge(), ...inside.merge()].map(([kind, geometry]): Piece => [geometry, kinds[kind]]),
    [flat(BOARD.w, BOARD.d, [BOARD.x, BOARD.y, BOARD.z]), print(paint.board(feet), 0.5)],
    [flat(31, 11.6, [2.4, TOP + 0.03, FRONT - 7.6]), print(paint.serviceLabel())],
    [flat(5.8, 7.7, [CPU.x, BOARD.y + 5.98, CPU.z]), print(paint.heatsinkLabel(), 0.5)],
    [flat(8.6, 14.6, [-14.8, 4.03, -29.4]), print(paint.riserLabel(), 0.7)],
    [flat(5.2, 10, [-POWER.x, FLOOR + POWER.h + 0.05, -26]), print(paint.powerLabel())],
    [new PlaneGeometry(BEZEL.w - 0.8, BEZEL.h - 0.7).translate(0, 0, FRONT - 0.2), print(paint.front(), 0.55)],
    [new PlaneGeometry(0.42, 4.2).translate(20.1, 1.7, FRONT + 2.02), glow('#36b3ea')],
    [new TorusGeometry(0.24, 0.05, 8, 28).translate(21.4, 3.2, FRONT + 1.46), glow('#58d67f')],
    [mergeGeometries(FAN_X.map((x) => flat(6, 5.4, [x, FLOOR + 7.28, FAN_Z]))), print(paint.fanLabel())],
  ]
  built = { body, lid: lidPile().map(([kind, geometry]): Piece => [geometry, Object.assign(kinds[kind].clone(), { transparent: true })]) }
  return built
}

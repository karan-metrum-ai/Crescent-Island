/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { Dots, Line, Solid } from '../../components/iso/react/draw'
import * as k from '../../components/iso/iso-kit'
import '../../components/iso/iso.css'
import styles from './SitesFigure.module.css'

const WIDTH = 1080
const HEIGHT = 610
const TILE = 104
const PITCH = 138
const SITES = [0, 1, 2, 3]
const SERVER: k.Plan = { x: 104, y: 208, w: 262, d: 196, r: 5 }
const SERVER_H = 34
const MAST = 128

const P = k.fitProjection(
  [...k.boxCorners({ x: 0, y: 0, w: PITCH * 3 + TILE, d: TILE, r: 0 }, -8, 0), ...k.boxCorners(SERVER, -6, SERVER_H), [TILE / 2 - 14, 30, MAST + 18]],
  WIDTH, HEIGHT, { pad: 20, azimuth: 50, elevation: 31 },
)
const box = (x: number, y: number, w: number, d: number, z: number, h: number, r = 1.5, bevel = 0) => k.slabOf({ x, y, w, d, r }, z, h, P, 4, bevel)
const post = (x: number, y: number, r: number, z: number, h: number) => k.cylinder(x, y, r, z, h, P, 24)
const at = (points: k.Point3[]) => k.pointsAt(points, P)
const steps = (count: number) => Array.from({ length: count }, (_, i) => i)

/** One 5G site: a mast with antennas, its equipment cabinets and three phones, on a paved tile. */
function Site({ index }: { index: number }) {
  const x = index * PITCH
  const plan = { x, y: 0, w: TILE, d: TILE, r: 8 }
  const mx = x + 34
  const my = 34
  const cabinets = [x + 60, x + 80]
  const phones: [number, number][] = [[x + 18, 72], [x + 36, 72], [x + 54, 72]]
  return (
    <g>
      <path className="iso-halo" d={k.haloOf(plan, -8, 6, P)} />
      <Solid paths={k.slabOf(plan, -8, 8, P, 8, 1)} tone="mid" />
      <Line d={k.planOutline(k.insetPlan(plan, 5), 0, P)} className={styles.signal} />
      <Dots points={at(k.corners(plan, 11).map(([px, py]) => [px, py, 0]))} size={1} />

      <Solid paths={post(mx, my, 12, 0, 3)} tone="mid" />
      <Dots points={at(steps(10).map((i) => [mx + Math.cos(i * 0.628) * 9.4, my + Math.sin(i * 0.628) * 9.4, 3]))} size={0.8} />
      <Solid paths={post(mx, my, 5, 3, 44)} tone="mid" crease="none" />
      <Solid paths={post(mx, my, 6, 45, 3)} tone="mid" />
      <Solid paths={post(mx, my, 4, 48, 40)} tone="mid" crease="none" />
      <Solid paths={post(mx, my, 5, 86, 3)} tone="mid" />
      <Solid paths={box(mx - 13, my - 9, 5, 9, 90, 34, 1.4)} tone="mid" />
      <Solid paths={post(mx, my, 3, 89, 34)} tone="mid" crease="none" />
      <Solid paths={post(mx, my, 10, 100, 2)} tone="mid" />
      <Solid paths={box(mx + 9, my - 6, 5, 9, 88, 36, 1.4, 0.6)} />
      <Solid paths={box(mx - 6, my + 9, 9, 5, 88, 36, 1.4, 0.6)} />
      <Line d={[96, 104, 112].map((z) => k.segment([mx - 5, my + 14, z], [mx + 2, my + 14, z], P)).join('')} tone="lo" />
      <Solid paths={post(mx, my, 1, 123, MAST - 112)} tone="hi" crease="none" />

      {cabinets.map((cx, i) => (
        <g key={cx}>
          <Solid paths={box(cx - 1, 27, 18, 26, 0, 3)} tone="lo" />
          <Solid paths={box(cx, 28, 16, 24, 3, i ? 30 : 38, 1.5, 0.8)} tone="hi" />
          <Line d={steps(5).map((j) => k.segment([cx + 3, 52, 10 + j * 3], [cx + 13, 52, 10 + j * 3], P)).join('')} tone="lo" />
          <Line d={k.segment([cx + 13, 52, i ? 26 : 32], [cx + 13, 52, i ? 29 : 36], P)} tone="hi" />
        </g>
      ))}

      {phones.map(([px, py]) => (
        <g key={px}>
          <Solid paths={box(px, py, 11, 21, 0, 2, 2)} tone="hi" />
          <Line d={k.planOutline({ x: px + 1.4, y: py + 2, w: 8.2, d: 17, r: 1 }, 2, P, 3)} tone="lo" />
          <Line d={k.lineOnTop([px + 3.6, py + 10], [px + 7.4, py + 10], 2, P)} tone="mid" free />
        </g>
      ))}
    </g>
  )
}

/** Cable from a site to the back of the server, flat on the floor with one rounded step sideways. */
function cable(index: number) {
  const from = index * PITCH + TILE / 2
  const to = SERVER.x + 40 + index * 60
  const bend = 146 + (index === 0 || index === 3 ? 22 : 0)
  const side = Math.sign(to - from)
  const r = Math.min(10, Math.abs(to - from) / 2)
  const corner = (cx: number, cy: number, sx: number, sy: number, turnFirst: boolean): k.Plane[] =>
    steps(7).map((i) => {
      const a = (i / 6) * (Math.PI / 2)
      const [u, v] = turnFirst ? [1 - Math.cos(a), Math.sin(a)] : [Math.sin(a), 1 - Math.cos(a)]
      return [cx + sx * u * r, cy + sy * v * r]
    })
  return k.onTop([[from, TILE], ...corner(from, bend - r, side, 1, true), ...corner(to - side * r, bend, side, 1, false), [to, SERVER.y]], -6, P)
}

function Machine() {
  const { x, y, w, d } = SERVER
  const front = y + d
  const inner = { x: x + 8, y: y + 8, w: w - 16, d: d - 42, r: 2 }
  const z = SERVER_H
  const card = { x: x + 26, y: y + 18, w: 58, d: 118, r: 3 }
  const cpu = { x: x + 134, y: y + 74, w: 58, d: 58, r: 3 }
  return (
    <g>
      <path className="iso-halo" d={k.haloOf(SERVER, -6, 10, P)} />
      <Solid paths={k.slabOf(SERVER, -6, z + 6, P, 5, 1)} tone="hi" />
      <Line d={k.planOutline(inner, z, P, 3)} tone="mid" />
      <Line d={k.lineOnTop([x, front - 26], [x + w, front - 26], z, P)} tone="mid" />

      <Line d={steps(12).map((i) => k.segment([x + 12 + i * 20, front, -1], [x + 12 + i * 20, front, z - 4], P)).join('')} tone="lo" />
      <Line d={[-1, z - 4].map((h) => k.segment([x + 12, front, h], [x + 232, front, h], P)).join('')} tone="lo" />
      <Dots points={at(steps(11).map((i) => [x + 22 + i * 20, front, z - 9]))} size={1.2} tone="hi" />

      {steps(7).map((i) => <Solid key={i} paths={box(cpu.x - 22 + i * 2.6 - (i % 2) * 0.2, cpu.y - 4, 1.3, 66, z, 9, 0.3)} tone="mid" crease="none" />)}
      <Solid paths={k.slabOf(k.insetPlan(cpu, -4), z, 3, P, 4)} tone="mid" />
      <g className={styles.xeon}><Solid paths={k.slabOf(cpu, z + 3, 13, P, 4, 0.8)} tone="hi" /></g>
      <Line d={steps(11).map((i) => k.lineOnTop([cpu.x + 4 + i * 5, cpu.y + 2], [cpu.x + 4 + i * 5, cpu.y + 56], z + 16, P)).join('')} className={styles.xeonLine} free />
      {steps(7).map((i) => <Solid key={i} paths={box(cpu.x + 64 + i * 2.8, cpu.y - 4, 1.3, 66, z, 9, 0.3)} tone="mid" crease="none" />)}

      <Solid paths={k.slabOf(k.insetPlan(card, -3), z, 2, P, 4)} tone="mid" />
      <g className={styles.gpu}><Solid paths={k.slabOf(card, z + 2, 15, P, 5, 1)} tone="hi" /></g>
      <Line d={k.planOutline(k.insetPlan(card, 5), z + 17, P, 3)} className={styles.gpuLine} />
      <Line d={steps(16).map((i) => k.lineOnTop([card.x + 12, card.y + 16 + i * 5.6], [card.x + 46, card.y + 16 + i * 5.6], z + 17, P)).join('')} className={styles.gpuLine} free />
      <Dots points={at(k.corners(card, 9).map(([px, py]) => [px, py, z + 17]))} size={1} tone="hi" />

      {[x + 126, x + 156].map((px) => (
        <g key={px}>
          <Solid paths={box(px, y + 16, 24, 40, z, 9, 1.5, 0.6)} tone="mid" />
          <Line d={steps(5).map((i) => k.lineOnTop([px + 4, y + 22 + i * 3], [px + 20, y + 22 + i * 3], z + 9, P)).join('')} tone="lo" free />
        </g>
      ))}
      <Solid paths={box(x + 198, y + 16, 44, 40, z, 9, 1.5, 0.6)} tone="mid" />
      <Line d={k.lineOnTop([x + 220, y + 17], [x + 220, y + 55], z + 9, P)} tone="lo" />
    </g>
  )
}

export function SitesFigure() {
  return (
    <figure className={styles.figure}>
      <div className={`iso ${styles.theme}`} data-theme="light">
        <svg
          className="iso-svg"
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label="Four 5G sites, each with a mast, cabinets and phones, wired to one server. Two sites have a fault. Their questions travel to the same card in the server, and both sites recover."
        >
          {SITES.map((index) => (
            <g key={index} className={styles.site} data-site={index}><Site index={index} /></g>
          ))}
          {SITES.map((index) => (
            <g key={index} className={styles.site} data-site={index}>
              <path className={styles.cable} d={cable(index)} />
              <path className={styles.pulse} d={cable(index)} />
            </g>
          ))}
          <Machine />
        </svg>
      </div>
      <figcaption className={styles.keys}>
        <span data-key="fault">Fault</span>
        <span data-key="work">Being repaired</span>
        <span data-key="good">Healthy</span>
        <span data-key="gpu">Crescent Island</span>
        <span data-key="xeon">Xeon 7</span>
      </figcaption>
    </figure>
  )
}

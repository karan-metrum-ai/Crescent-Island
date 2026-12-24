/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { Dots, Line, Solid } from '../../components/iso/react/draw'
import * as k from '../../components/iso/iso-kit'
import '../../components/iso/iso.css'
import { ServerIso } from './ServerIso'
import { SERVER, SERVER_TOP } from './serverPlan'
import styles from './SitesFigure.module.css'

const WIDTH = 1080
const HEIGHT = 740
const TILE = 104
const PITCH = 138
const SITES = [0, 1, 2, 3]
const MAST = 128

const P = k.fitProjection(
  [...k.boxCorners({ x: 0, y: 0, w: PITCH * 3 + TILE, d: TILE, r: 0 }, -8, 0), ...k.boxCorners({ ...SERVER, x: SERVER.x - 13, w: SERVER.w + 26 }, -6, SERVER_TOP), [TILE / 2 - 14, 30, MAST + 18]],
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
  const to = SERVER.x + 40 + index * 66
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

/** A name outside the machine, with a line to the part it names. Readable where the printing on the part is not. */
function Callout({ part, to, title, note, anchor }: { part: k.Point3; to: k.Flat; title: string; note: string; anchor: 'start' | 'end' }) {
  const [px, py] = k.iso(part, P)
  const [tx, ty] = to
  const end = anchor === 'start' ? tx + 270 : tx - 300
  return (
    <g className={styles.callout}>
      <path d={`M${px.toFixed(1)} ${py.toFixed(1)}L${end} ${ty + 4}H${tx}`} />
      <circle cx={px} cy={py} r="3.5" />
      <text x={tx} y={ty - 3} textAnchor={anchor}>{title}</text>
      <text x={tx} y={ty + 17} textAnchor={anchor} data-note="">{note}</text>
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
          aria-label="Four 5G sites, each with a mast, cabinets and phones, wired to one Dell PowerEdge R9810 with an Intel Xeon 7 processor and an Intel Crescent Island card. Two sites have a fault. Their questions travel to the same card in the server, and both sites recover."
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
          <ServerIso P={P} />
          <Callout part={[SERVER.x + 92, SERVER.y + 176, 34]} to={[24, 190]} anchor="start" title="Intel Xeon 7" note="192 cores run all but the model" />
          <Callout part={[SERVER.x + 262, SERVER.y + 92, 43]} to={[1056, 650]} anchor="end" title="Intel Crescent Island" note="GPU D270 does the reasoning" />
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

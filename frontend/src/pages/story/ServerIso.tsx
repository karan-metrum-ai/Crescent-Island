/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { Dots, FaceText, Line, Solid } from '../../components/iso/react/draw'
import * as k from '../../components/iso/iso-kit'
import { CARD, CPU, FAN_X, FAN_Z, FRONT, LID_FRONT, MEMORY_X, MEMORY_Z, POWER, REAR, W } from '../../three/r9810/layout'
import { SERVER, SERVER_TOP } from './serverPlan'
import styles from './SitesFigure.module.css'

/*
 * The PowerEdge R9810 as an isometric cutaway: drive cover on, lid off behind it. Parts sit where the
 * 3D model puts them (three/r9810/layout.ts). Width is to scale; depth is shortened so it fits the figure.
 */
const WALL = 40
const BAY = SERVER_TOP

const SX = SERVER.w / W
const SY = SERVER.d / (FRONT - REAR)
/** Centimetres from the 3D model to the figure's floor plan. */
const X = (cm: number) => SERVER.x + (cm + W / 2) * SX
const Y = (cm: number) => SERVER.y + (cm - REAR) * SY

const RIGHT = SERVER.x + SERVER.w
const NOSE = SERVER.y + SERVER.d
const BAY_Y = Y(LID_FRONT)
const MARK = { w: 322, h: 108 }

const steps = (count: number) => Array.from({ length: count }, (_, i) => i)

/** One honeycomb cell of the bezel, in the flat coordinates of the front face. */
const hexagon = (cx: number, cy: number, r: number) =>
  steps(6).map((i) => `${i ? 'L' : 'M'}${(cx + r * Math.cos((i * Math.PI) / 3)).toFixed(1)} ${(cy + r * Math.sin((i * Math.PI) / 3)).toFixed(1)}`).join('') + 'Z'
/** The front face runs from the lid down to the chassis base. */
const FACE = BAY - 4
/*
 * The grille is two matching honeycomb panels, one each side of the Dell mark. Columns hold two cells and
 * one cell in turn, so each panel starts and ends square and sits centred on the face.
 */
const HEX = 9
const PITCH = { x: HEX * 1.5 + 1.7, y: HEX * Math.sqrt(3) + 2 }
const COLUMNS = 5
const INSET = 14
const PANEL = (COLUMNS - 1) * PITCH.x + HEX * 2
const HONEYCOMB = [INSET, SERVER.w - INSET - PANEL]
  .flatMap((left) => steps(COLUMNS).flatMap((col) => (col % 2 ? [0] : [-0.5, 0.5]).map((row) => hexagon(left + HEX + col * PITCH.x, FACE / 2 + row * PITCH.y, HEX))))
  .join('')
const BADGE = { w: 80, h: (80 * MARK.h) / MARK.w }

export function ServerIso({ P }: { P: k.Projection }) {
  const box = (x: number, y: number, w: number, d: number, z: number, h: number, r = 1.5, bevel = 0) => k.slabOf({ x, y, w, d, r }, z, h, P, 4, bevel)
  const top = (from: k.Plane, to: k.Plane, z: number) => k.lineOnTop(from, to, z, P)
  const at = (points: k.Point3[]) => k.pointsAt(points, P)

  const cpu = { x: X(CPU.x) - 33, y: Y(CPU.z) - 36, w: 66, d: 72, r: 4 }
  const card = { x: X(CARD.x) - 36, y: Y(CARD.z) - 62, w: 74, d: 132, r: 4 }
  const psu = (side: number) => ({ x: X(side * POWER.x) - (POWER.w * SX) / 2, y: Y(POWER.z) - (POWER.d * SY) / 2, w: POWER.w * SX, d: POWER.d * SY })
  const badge = 46

  return (
    <g>
      <defs>
        <mask id="dell-mark" maskUnits="userSpaceOnUse" x="0" y="0" width={MARK.w} height={MARK.h}>
          <image href={`${import.meta.env.BASE_URL}brand/dell-wordmark-white.png`} width={MARK.w} height={MARK.h} />
        </mask>
      </defs>
      <path className="iso-halo" d={k.haloOf(SERVER, -6, 12, P)} />
      <Solid paths={k.slabOf(SERVER, -6, 10, P, 5, 1)} tone="hi" />
      <Line d={k.planOutline(k.insetPlan(SERVER, 7), 4, P, 3)} tone="lo" />

      {/* Back and left walls stand behind everything inside. */}
      <Solid paths={box(SERVER.x, SERVER.y, SERVER.w, 6, 4, WALL - 4)} tone="mid" />
      <Solid paths={box(SERVER.x, SERVER.y + 6, 6, BAY_Y - SERVER.y - 6, 4, WALL - 4)} tone="mid" />

      {/* Rear left: power supply with its riser cage above. */}
      <Solid paths={box(psu(-1).x, psu(-1).y, psu(-1).w, psu(-1).d, 4, 18, 2, 0.6)} tone="mid" />
      <Line d={steps(7).map((i) => top([psu(-1).x + 7, psu(-1).y + 10 + i * 5], [psu(-1).x + psu(-1).w - 7, psu(-1).y + 10 + i * 5], 22)).join('')} tone="lo" free />
      <Solid paths={box(psu(-1).x + 2, psu(-1).y + 48, psu(-1).w - 4, 46, 22, 5, 1.5)} tone="mid" />
      <Dots points={at(k.corners({ x: psu(-1).x + 2, y: psu(-1).y + 48, w: psu(-1).w - 4, d: 46, r: 0 }, 5).map(([x, y]) => [x, y, 27]))} size={1} />

      {/* Riser slots and the management boards in the middle bay. */}
      {[-6.2, -2, 2.2].map((cm) => <Solid key={cm} paths={box(X(cm) - 3, Y(-17) - 22, 6, 44, 4, 7, 1)} tone="mid" />)}

      {/* Right: power supply, then the card above it on its riser. */}
      <Solid paths={box(psu(1).x, psu(1).y, psu(1).w, psu(1).d, 4, 18, 2, 0.6)} tone="mid" />
      <Solid paths={box(card.x - 5, card.y + 12, 5, card.d - 24, 4, 26, 1)} tone="mid" />
      <g className={styles.gpu}><Solid paths={k.slabOf(card, 30, 13, P, 5, 1)} tone="hi" /></g>
      <Line d={k.planOutline(k.insetPlan(card, 5), 43, P, 3)} className={styles.gpuLine} />
      <Line d={steps(9).map((i) => top([card.x + 12, card.y + 66 + i * 6], [card.x + card.w - 12, card.y + 66 + i * 6], 43)).join('')} className={styles.gpuLine} free />
      <FaceText transform={k.topMatrix([card.x + 11, card.y + 40], 43, P)} size={27}><tspan className={styles.model}>D270</tspan></FaceText>
      <Dots points={at(k.corners(card, 9).map(([px, py]) => [px, py, 43]))} size={1} tone="hi" />

      {/* Memory, eight slots each side of the processor. */}
      {[...MEMORY_X].sort((a, b) => a - b).filter((cm) => cm < CPU.x).map((cm) => <Dimm key={cm} x={X(cm)} y={Y(MEMORY_Z) - 33} P={P} />)}

      <Solid paths={k.slabOf(k.insetPlan(cpu, -3), 4, 6, P, 4)} tone="mid" />
      <g className={styles.xeon}><Solid paths={k.slabOf(cpu, 10, 24, P, 4, 1)} tone="hi" /></g>
      <Line d={steps(9).map((i) => top([cpu.x + 4 + i * 7.2, cpu.y + cpu.d - 11], [cpu.x + 4 + i * 7.2, cpu.y + cpu.d - 2], 34)).join('')} className={styles.xeonLine} free />
      <image href={`${import.meta.env.BASE_URL}brand/xeon-badge.png`} width={badge} height={badge} transform={k.topMatrix([cpu.x + (cpu.w - badge) / 2, cpu.y + 8], 34, P)} />

      {[...MEMORY_X].sort((a, b) => a - b).filter((cm) => cm > CPU.x).map((cm) => <Dimm key={cm} x={X(cm)} y={Y(MEMORY_Z) - 33} P={P} />)}

      {/* Fan wall. */}
      {FAN_X.map((cm) => {
        const fx = X(cm) - 21
        const fy = Y(FAN_Z) - 16
        return (
          <g key={cm}>
            <Solid paths={box(fx, fy, 42, 32, 4, 32, 3, 0.8)} tone="mid" />
            <path className={styles.fanTab} d={k.planOutline({ x: fx + 5, y: fy + 20, w: 14, d: 6, r: 2 }, 36, P, 3)} />
            <Line d={k.ring(fx + 21, fy + 16, 11, 36, P, 28)} tone="lo" />
            <Dots points={at([[fx + 21, fy + 16, 36]])} size={2} />
          </g>
        )
      })}

      {/* The right wall is nearer than everything inside. It is cut low so the card stays in view. */}
      <Solid paths={box(RIGHT - 6, SERVER.y + 6, 6, BAY_Y - SERVER.y - 6, 4, WALL - 14)} tone="mid" />

      {/* Drive bay with its cover on: the Dell mark and model name go on top. */}
      <Solid paths={box(SERVER.x, BAY_Y, SERVER.w, NOSE - BAY_Y, 4, BAY - 4, 3, 1)} tone="hi" />
      <Line d={top([SERVER.x, BAY_Y + 9], [RIGHT, BAY_Y + 9], BAY)} tone="mid" />
      <g transform={k.topMatrix([SERVER.x + 24, BAY_Y + 22], BAY, P)}>
        <g transform={`scale(${96 / MARK.w})`}><rect className={styles.dell} width={MARK.w} height={MARK.h} mask="url(#dell-mark)" /></g>
      </g>
      <FaceText transform={k.topMatrix([SERVER.x + 134, BAY_Y + 42], BAY, P)} size={17} tone="hi">PowerEdge R9810</FaceText>
      <Line d={steps(3).map((i) => top([SERVER.x + 24, BAY_Y + 62 + i * 7], [SERVER.x + 24 + 110 - i * 24, BAY_Y + 62 + i * 7], BAY)).join('')} tone="lo" free />

      {/* Front bezel, drawn flat and then laid onto the face. */}
      <g transform={k.sideMatrix([SERVER.x, NOSE], BAY, P, 'left')}>
        <path className={styles.bezel} d={HONEYCOMB} />
        <g transform={`translate(${(SERVER.w - BADGE.w) / 2} ${(FACE - BADGE.h) / 2}) scale(${BADGE.w / MARK.w})`}><rect className={styles.dell} width={MARK.w} height={MARK.h} mask="url(#dell-mark)" /></g>
      </g>

      {/* Rack ears. */}
      {[SERVER.x - 13, RIGHT].map((ex) => (
        <Solid key={ex} paths={box(ex, NOSE - 14, 13, 14, 0, BAY - 2, 2, 0.8)} tone="mid" />
      ))}
      <path className={styles.status} d={k.segment([RIGHT + 6, NOSE, 14], [RIGHT + 6, NOSE, 38], P)} />
      <Dots points={at([[SERVER.x - 7, NOSE, 36]])} size={2.6} tone="hi" />
    </g>
  )
}

function Dimm({ x, y, P }: { x: number; y: number; P: k.Projection }) {
  return (
    <>
      <Solid paths={k.slabOf({ x: x - 2, y: y - 3, w: 4, d: 72, r: 0.5 }, 4, 4, P)} tone="lo" crease="none" />
      <Solid paths={k.slabOf({ x: x - 1.2, y, w: 2.4, d: 66, r: 0.5 }, 8, 17, P)} tone="mid" crease="none" />
    </>
  )
}

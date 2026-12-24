/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { useFrame, useThree } from '@react-three/fiber'
import { use, useEffect, useRef } from 'react'
import { MathUtils, type Group } from 'three'
import { CARD_PARTS } from './labels'
import { loadMarkings, type Markings } from './markings'
import { PartLabel } from './PartLabel'
import { Boxes, Mark, type Box } from './parts'
import {
  LENGTH, PCB_FRONT, SHROUD_FRONT, boardGeometry, bracketGeometry, frameGeometry, rearEndGeometry, rearGeometry,
  shroudBottom, shroudFace, shroudTop, tabGeometry,
} from './shapes'

const range = (count: number) => Array.from({ length: count }, (_, i) => i)

const CHIP = [10.4, 6] as const
const BLUE = '#1f35c7'

// Board parts are placed after Intel's bare-board picture; counts are illustrative.
const MEMORY: Box[] = [
  ...range(4).map((i): Box => ({ at: [CHIP[0] - 2.4 + i * 1.6, 10.05, 0.26], size: [1.3, 1.05, 0.2] })),
  ...range(4).flatMap((i): Box[] =>
    [-4, 4].map((side) => ({ at: [CHIP[0] + side, CHIP[1] - 2.4 + i * 1.6, 0.26], size: [1.05, 1.3, 0.2] })),
  ),
]
const INDUCTORS: Box[] = range(9).flatMap((i) => [
  { at: [4.45, 2.1 + i * 0.98, 0.4], size: [1.05, 0.84, 0.48] },
  { at: [16.6, 2.1 + i * 0.98, 0.4], size: [1.05, 0.84, 0.48] },
])
const POWER_STAGES: Box[] = range(9).flatMap((i) => [
  { at: [3.2, 2.1 + i * 0.98, 0.21], size: [0.62, 0.7, 0.1] },
  { at: [17.85, 2.1 + i * 0.98, 0.21], size: [0.62, 0.7, 0.1] },
])
const SMALL_PARTS: Box[] = [
  ...range(26).flatMap((i): Box[] => [
    { at: [5.3, 1.9 + i * 0.33, 0.2], size: [0.24, 0.14, 0.1] },
    { at: [15.6, 1.9 + i * 0.33, 0.2], size: [0.24, 0.14, 0.1] },
  ]),
  ...range(24).map((i): Box => ({ at: [7 + i * 0.33, 1.4, 0.2], size: [0.14, 0.22, 0.1] })),
  ...range(60).map((i): Box => ({ at: [19 + (i % 10) * 0.62, 2.4 + Math.floor(i / 10) * 1.35, 0.21], size: [0.16, 0.26, 0.1] })),
]
const CONTROLLERS: Box[] = [
  { at: [21, 8.7, 0.25], size: [1.3, 1.3, 0.18] },
  { at: [23.4, 6, 0.25], size: [1.1, 1.1, 0.18] },
  { at: [20.6, 4.4, 0.25], size: [0.9, 1.4, 0.18] },
  { at: [1.6, 7.6, 0.25], size: [1, 1, 0.18] },
  { at: [1.6, 4.2, 0.25], size: [0.9, 0.9, 0.18] },
]
const CONTACTS: Box[] = [
  ...range(11).map((i): Box => ({ at: [6.2 + i * 0.095, 0.33, 0.165], size: [0.06, 0.56, 0.02] })),
  ...range(71).map((i): Box => ({ at: [7.56 + i * 0.103, 0.33, 0.165], size: [0.065, 0.56, 0.02] })),
]
const PACKAGE_PARTS: Box[] = range(20).flatMap((i) => [
  { at: [-2.2 + i * 0.23, 2.28, 0.32], size: [0.12, 0.22, 0.1] },
  { at: [-2.2 + i * 0.23, -2.28, 0.32], size: [0.12, 0.22, 0.1] },
])
const FINS: Box[] = range(30).map((i) => ({ at: [13.9, 1.45 + i * 0.285, 2.3], size: [24.2, 0.07, 2.1] }))
const VENT_SLATS: Box[] = range(21).map((i) => ({ at: [-0.02, 1.95 + i * 0.4, 1.85], size: [0.3, 0.05, 3.05] }))

// Opened, the layers fan out sideways so the chip stays in view.
const HEATSINK_TRAVEL = 15
const SHROUD_TRAVEL = 27
const OPEN_TURN = 0.42
const OPEN_LIFT = 2.6

const Black = () => <meshStandardMaterial color="#1b1b1c" metalness={0.45} roughness={0.5} />
const Shell = () => <meshStandardMaterial color="#565654" metalness={0.72} roughness={0.42} />

function Shroud({ marks }: { marks: Markings }) {
  const face = SHROUD_FRONT + 0.012
  return (
    <>
      <mesh geometry={shroudFace} position={[0, 0, SHROUD_FRONT - 0.17]}><Shell /></mesh>
      <mesh geometry={shroudTop} position={[0, 0, PCB_FRONT + 0.1]}><Shell /></mesh>
      <mesh geometry={shroudBottom} position={[0, 0, PCB_FRONT + 0.1]}><Shell /></mesh>
      <mesh position={[4.5, 11.01, 1.65]}>
        <boxGeometry args={[8.75, 0.03, 2.7]} />
        <Black />
      </mesh>
      <Boxes boxes={[{ at: [4.5, 11.015, 3.18], size: [8.75, 0.035, 0.32] }, { at: [25.1, 11.015, 3.18], size: [3.1, 0.035, 0.32] }]}>
        <meshStandardMaterial color={BLUE} roughness={0.45} />
      </Boxes>
      <Mark map={marks.logoWhite} at={[3.4, 11.032, 1.75]} size={[2.5, 0.99]} flat />
      <Mark map={marks.top} at={[25.1, 11.012, 1.7]} size={[2.7, 1.35]} flat />
      <Mark map={marks.logoFoil} at={[4.05, 2.35, face]} size={[3.4, 1.34]} />
      <Mark map={marks.model} at={[19.6, 7.8, face]} size={[12.4, 4.24]} />
    </>
  )
}

function Heatsink() {
  return (
    <>
      <Boxes boxes={FINS}>
        <meshStandardMaterial color="#c3c7cc" metalness={0.85} roughness={0.35} />
      </Boxes>
      <mesh position={[13.9, 5.6, 1.1]}>
        <boxGeometry args={[24.2, 8.7, 0.3]} />
        <meshStandardMaterial color="#7f858c" metalness={0.85} roughness={0.4} />
      </mesh>
      <mesh position={[CHIP[0], CHIP[1], 0.82]}>
        <boxGeometry args={[5, 5, 0.28]} />
        <meshStandardMaterial color="#c47a4e" metalness={0.9} roughness={0.32} />
      </mesh>
    </>
  )
}

function Chip({ marks }: { marks: Markings }) {
  return (
    <group position={[CHIP[0], CHIP[1], PCB_FRONT]}>
      <mesh position={[0, 0, 0.12]}>
        <boxGeometry args={[6.4, 6.4, 0.24]} />
        <meshStandardMaterial color="#14265c" roughness={0.45} metalness={0.2} />
      </mesh>
      <mesh geometry={frameGeometry} position={[0, 0, 0.26]}>
        <meshStandardMaterial color="#c3c8cf" metalness={0.85} roughness={0.32} />
      </mesh>
      <Boxes boxes={PACKAGE_PARTS}>
        <meshStandardMaterial color="#b9b4a8" metalness={0.6} roughness={0.4} />
      </Boxes>
      <mesh position={[0, 0, 0.29]}>
        <boxGeometry args={[2.5, 3.77, 0.1]} />
        <meshStandardMaterial color="#1c3fb8" metalness={0.5} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0, 0.345]}>
        <planeGeometry args={[2.5, 3.77]} />
        <meshStandardMaterial map={marks.die} emissiveMap={marks.die} emissive="#ffffff" emissiveIntensity={0.22} metalness={0.3} roughness={0.28} />
      </mesh>
    </group>
  )
}

function Board({ marks }: { marks: Markings }) {
  return (
    <>
      <mesh geometry={boardGeometry}>
        <meshStandardMaterial color="#15191d" metalness={0.15} roughness={0.55} />
      </mesh>
      <mesh position={[LENGTH / 2, 10.97, 0.08]}>
        <boxGeometry args={[LENGTH, 0.05, 0.08]} />
        <meshStandardMaterial color="#8a4a38" metalness={0.6} roughness={0.45} />
      </mesh>
      <mesh position={[LENGTH / 2, 6, -0.12]}>
        <boxGeometry args={[LENGTH - 0.3, 9.4, 0.16]} />
        <Black />
      </mesh>
      <Chip marks={marks} />
      <Boxes boxes={MEMORY}><meshStandardMaterial color="#0c0d0f" roughness={0.38} metalness={0.2} /></Boxes>
      <Boxes boxes={INDUCTORS}><meshStandardMaterial color="#59605f" roughness={0.6} metalness={0.35} /></Boxes>
      <Boxes boxes={POWER_STAGES}><meshStandardMaterial color="#232629" roughness={0.45} /></Boxes>
      <Boxes boxes={SMALL_PARTS}><meshStandardMaterial color="#a99f8d" roughness={0.45} metalness={0.4} /></Boxes>
      <Boxes boxes={CONTROLLERS}><meshStandardMaterial color="#101214" roughness={0.4} /></Boxes>
      <Boxes boxes={CONTACTS}><meshStandardMaterial color="#d9a441" metalness={0.9} roughness={0.28} /></Boxes>
      <mesh position={[25.7, 8.6, 0.75]}>
        <boxGeometry args={[1.7, 2.2, 1.1]} />
        <Black />
      </mesh>
    </>
  )
}

function Mounting() {
  return (
    <>
      <mesh geometry={bracketGeometry} rotation={[0, -Math.PI / 2, 0]}><Black /></mesh>
      <mesh geometry={tabGeometry} rotation={[Math.PI / 2, 0, 0]} position={[0, 11.2, 0]}><Black /></mesh>
      <Boxes boxes={VENT_SLATS}><meshStandardMaterial color="#141415" metalness={0.4} roughness={0.55} /></Boxes>
      <mesh geometry={rearGeometry} position={[0, 0, -0.1]}><Black /></mesh>
      <mesh geometry={rearEndGeometry} position={[0, 0, 0.05]}><Black /></mesh>
    </>
  )
}

/**
 * Intel GPU D270 (code name Crescent Island), modelled from Intel's published pictures.
 * Set `open` to lift the cover and heatsink off the board. The group is centred on the card.
 */
export function CrescentIslandCard({ open = false, still = false }: { open?: boolean; still?: boolean }) {
  const marks = use(loadMarkings())
  const turn = useRef<Group>(null)
  const root = useRef<Group>(null)
  const heatsink = useRef<Group>(null)
  const shroud = useRef<Group>(null)
  const progress = useRef(open ? 1 : 0)
  const invalidate = useThree((state) => state.invalidate)
  const goal = open ? 1 : 0

  useEffect(() => invalidate(), [goal, invalidate])

  useFrame((state, delta) => {
    if (!turn.current || !root.current || !heatsink.current || !shroud.current) return
    const next = still ? goal : MathUtils.damp(progress.current, goal, 3.2, Math.min(delta, 1 / 30))
    progress.current = Math.abs(goal - next) < 0.0005 ? goal : next
    const p = progress.current
    heatsink.current.position.z = p * HEATSINK_TRAVEL
    shroud.current.position.z = p * SHROUD_TRAVEL
    turn.current.rotation.y = p * OPEN_TURN
    root.current.position.y = -5.2 + p * OPEN_LIFT
    root.current.position.z = -1.8 - (p * SHROUD_TRAVEL) / 2
    if (p !== goal) state.invalidate()
  })

  return (
    <group ref={turn}>
      <group ref={root} position={[-15.2, -5.2, -1.8]}>
        <Board marks={marks} />
        <Mounting />
        <group ref={heatsink}>
          <Heatsink />
          {open && <PartLabel label={CARD_PARTS.heatsink} at={[12, 9.4, 3.3]} rise={70} side="right" />}
        </group>
        <group ref={shroud}>
          <Shroud marks={marks} />
          {open && <PartLabel label={CARD_PARTS.cover} at={[13, 1.4, SHROUD_FRONT]} rise={-34} />}
        </group>
        {open && (
          <>
            <PartLabel label={CARD_PARTS.delivery} at={[4.45, 2.4, 0.7]} rise={-108} />
            <PartLabel label={CARD_PARTS.chip} at={[CHIP[0], CHIP[1], 0.6]} rise={138} side="left" />
            <PartLabel label={CARD_PARTS.memory} at={[CHIP[0] + 4, CHIP[1] + 2.4, 0.4]} rise={56} side="right" />
            <PartLabel label={CARD_PARTS.power} at={[25.7, 8.6, 1.3]} rise={84} side="right" />
            <PartLabel label={CARD_PARTS.pcie} at={[11, 0.3, 0.2]} rise={-34} />
          </>
        )}
      </group>
    </group>
  )
}

/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { useFrame, useThree } from '@react-three/fiber'
import { use, useEffect, useRef } from 'react'
import { MathUtils, Matrix4, Quaternion, Vector3, type Group, type MeshStandardMaterial } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { dell } from '../../styles/theme'
import { CrescentIslandCard } from '../crescent-island/CrescentIslandCard'
import { Boxes, type Triple } from '../crescent-island/parts'
import * as s from './shapes'
import type { ServerView } from './views'

// The card lies flat: its face up, its bracket at the rear of the server.
const LYING = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(new Vector3(0, 0, 1), new Vector3(1, 0, 0), new Vector3(0, 1, 0)))

const rounded = new Map<string, RoundedBoxGeometry>()
function roundedBox([w, h, d]: Triple, r: number) {
  const key = [w, h, d, r].join()
  let geometry = rounded.get(key)
  if (!geometry) rounded.set(key, (geometry = new RoundedBoxGeometry(w, h, d, 3, r)))
  return geometry
}

function Block({ at, size, r = 0.12, color, metal = 0.7, rough = 0.42 }: { at: Triple; size: Triple; r?: number; color: string; metal?: number; rough?: number }) {
  return (
    <mesh position={at} geometry={roundedBox(size, r)}>
      <meshStandardMaterial color={color} metalness={metal} roughness={rough} />
    </mesh>
  )
}

/** A Dell-blue outline around the part being talked about. */
function Marker({ at, size, on, still }: { at: Triple; size: readonly [number, number]; on: boolean; still: boolean }) {
  const group = useRef<Group>(null)
  const invalidate = useThree((state) => state.invalidate)
  const goal = on ? 1 : 0
  useEffect(() => invalidate(), [goal, invalidate])
  useFrame((state, delta) => {
    if (!group.current) return
    const now = group.current.scale.y
    const damped = still ? goal : MathUtils.damp(now, goal, 5, Math.min(delta, 1 / 30))
    const next = Math.abs(damped - goal) < 0.004 ? goal : damped
    group.current.scale.y = Math.max(next, 0.0001)
    group.current.visible = next > 0.01
    if (next !== goal) state.invalidate()
  })
  const [w, d] = size
  return (
    <group ref={group} position={at} scale-y={0.0001} visible={false}>
      <Boxes boxes={[
        { at: [0, 0.2, d / 2], size: [w + 0.4, 0.4, 0.4] }, { at: [0, 0.2, -d / 2], size: [w + 0.4, 0.4, 0.4] },
        { at: [w / 2, 0.2, 0], size: [0.4, 0.4, d] }, { at: [-w / 2, 0.2, 0], size: [0.4, 0.4, d] },
      ]}>
        <meshBasicMaterial color={dell.blue400} toneMapped={false} />
      </Boxes>
    </group>
  )
}

function Lid({ open, still }: { open: boolean; still: boolean }) {
  const group = useRef<Group>(null)
  const invalidate = useThree((state) => state.invalidate)
  const progress = useRef(open ? 1 : 0)
  const goal = open ? 1 : 0
  useEffect(() => invalidate(), [goal, invalidate])
  useFrame((state, delta) => {
    if (!group.current) return
    const next = still ? goal : MathUtils.damp(progress.current, goal, 3, Math.min(delta, 1 / 30))
    const p = (progress.current = Math.abs(next - goal) < 0.002 ? goal : next)
    group.current.position.set(0, p * 22, -p * 46)
    group.current.visible = p < 0.97
    const opacity = 1 - MathUtils.smoothstep(p, 0.35, 0.95)
    group.current.traverse((node) => {
      const material = (node as { material?: MeshStandardMaterial }).material
      if (material) material.opacity = opacity
    })
    if (p !== goal) state.invalidate()
  })
  const depth = s.LID_FRONT - s.REAR
  const middle = (s.LID_FRONT + s.REAR) / 2
  return (
    <group ref={group}>
      <mesh position={[0, s.TOP - 0.08, middle]} geometry={roundedBox([s.W, 0.24, depth], 0.1)}>
        <meshStandardMaterial transparent color="#c6cbd1" metalness={0.8} roughness={0.38} />
      </mesh>
      <Boxes boxes={s.LID_VENTS}><meshStandardMaterial transparent color="#2a2e33" roughness={0.7} /></Boxes>
      <mesh position={[14, s.TOP + 0.12, 15]} geometry={roundedBox([10, 0.24, 3.4], 0.1)}>
        <meshStandardMaterial transparent color="#24282d" metalness={0.3} roughness={0.5} />
      </mesh>
      <mesh position={[17.4, s.TOP + 0.22, 15]} geometry={roundedBox([2, 0.2, 2], 0.08)}>
        <meshStandardMaterial transparent color={dell.blue600} roughness={0.45} />
      </mesh>
    </group>
  )
}

function Front() {
  const wordmark = use(s.loadWordmark())
  return (
    <>
      <Block at={[0, 0, s.FRONT - 1]} size={[s.W, s.H, 1]} color="#17191c" metal={0.4} rough={0.6} />
      <Boxes boxes={s.DRIVES}><meshStandardMaterial color="#30353b" metalness={0.5} roughness={0.5} /></Boxes>
      <Boxes boxes={s.DRIVE_HANDLES}><meshStandardMaterial color="#15171a" metalness={0.3} roughness={0.5} /></Boxes>
      <Boxes boxes={s.DRIVE_LIGHTS}><meshBasicMaterial color="#7bd88f" toneMapped={false} /></Boxes>
      <Boxes boxes={s.BEZEL}><meshStandardMaterial color="#a4abb3" metalness={0.85} roughness={0.32} /></Boxes>
      <Boxes boxes={s.BEZEL_FRAME}><meshStandardMaterial color="#1a1c1f" metalness={0.5} roughness={0.45} /></Boxes>
      <mesh position={[0, 0, s.FRONT + 1.3]}>
        <planeGeometry args={[4.9, 1.64]} />
        <meshBasicMaterial map={wordmark} transparent toneMapped={false} />
      </mesh>
      {[-1, 1].map((side) => (
        <Block key={side} at={[side * (s.W / 2 + 0.9), 0, s.FRONT - 0.6]} size={[2.6, s.H, 3.4]} r={0.3} color="#c6cbd1" metal={0.8} rough={0.36} />
      ))}
      <Block at={[-s.W / 2 - 0.9, 1.9, s.FRONT + 1.12]} size={[0.28, 2.4, 0.1]} r={0.04} color="#5cc1ee" metal={0} rough={0.4} />
      <mesh position={[s.W / 2 + 0.9, 2.6, s.FRONT + 1.12]}>
        <torusGeometry args={[0.42, 0.08, 10, 32]} />
        <meshBasicMaterial color="#7bd88f" toneMapped={false} />
      </mesh>
      <Block at={[0, s.TOP - 0.1, (s.FRONT + s.LID_FRONT) / 2 - 0.6]} size={[s.W, 0.22, s.FRONT - s.LID_FRONT - 0.6]} r={0.08} color="#aab0b7" metal={0.8} rough={0.4} />
      <Block at={[0, s.FLOOR + 3.6, s.LID_FRONT + 0.4]} size={[s.W - 1.4, 7.2, 0.3]} r={0.05} color="#12382b" metal={0.2} rough={0.55} />
    </>
  )
}

function Inside() {
  return (
    <>
      <Block at={[0, s.FLOOR + 0.02, -7]} size={[s.W - 1.6, 0.18, 44]} r={0.06} color="#14392c" metal={0.2} rough={0.55} />
      <Boxes boxes={s.BOARD_PARTS}><meshStandardMaterial color="#8f9186" metalness={0.35} roughness={0.5} /></Boxes>
      <Boxes boxes={s.CHOKES}><meshStandardMaterial color="#41464d" metalness={0.4} roughness={0.5} /></Boxes>

      <Block at={[0, s.FLOOR + 0.6, s.CPU_Z]} size={[10.6, 1, 12.4]} r={0.1} color="#1b1d20" metal={0.3} rough={0.5} />
      <Block at={[0, s.FLOOR + 1.25, s.CPU_Z]} size={[9.9, 0.4, 11.6]} color="#b9b2a6" metal={0.9} rough={0.3} />
      <Boxes boxes={s.CPU_FINS}><meshStandardMaterial color="#d3d8dd" metalness={0.8} roughness={0.34} /></Boxes>
      <Boxes boxes={s.HEAT_PIPES}><meshStandardMaterial color="#c9835d" metalness={0.95} roughness={0.28} /></Boxes>
      <Block at={[0, s.FLOOR + 6.1, s.CPU_Z]} size={[6.2, 0.24, 5]} color="#dfe3e7" metal={0.8} rough={0.3} />

      <Boxes boxes={s.DIMM_SLOTS}><meshStandardMaterial color="#141618" roughness={0.6} /></Boxes>
      <Boxes boxes={s.DIMMS}><meshStandardMaterial color="#1d5a44" metalness={0.2} roughness={0.5} /></Boxes>
      <Boxes boxes={s.DIMM_CHIPS}><meshStandardMaterial color="#17191b" metalness={0.2} roughness={0.4} /></Boxes>
      <Boxes boxes={s.DIMM_LATCHES}><meshStandardMaterial color="#e3e6e9" roughness={0.5} /></Boxes>

      <Boxes boxes={s.FANS}><meshStandardMaterial color="#23272c" metalness={0.1} roughness={0.55} /></Boxes>
      <Boxes boxes={s.FAN_GRILLES}><meshStandardMaterial color="#4a5058" metalness={0.4} roughness={0.5} /></Boxes>
      <Boxes boxes={s.FAN_TABS}><meshStandardMaterial color="#e67f01" roughness={0.5} /></Boxes>
      <Boxes boxes={s.FAN_WALLS}><meshStandardMaterial color="#a2a8af" metalness={0.85} roughness={0.38} /></Boxes>

      <group position={[s.CARD_X, s.FLOOR + 4.1, s.CARD_Z]} quaternion={LYING}>
        <CrescentIslandCard still />
      </group>

      {s.POWER_X.map((x) => (
        <group key={x}>
          <Block at={[x, s.FLOOR + 2.5, -26.4]} size={[7.2, 4.6, 20.6]} r={0.25} color="#a0a6ad" metal={0.85} rough={0.4} />
          <Block at={[x, s.FLOOR + 4.84, -24]} size={[5, 0.06, 7]} r={0.02} color="#eef1f3" metal={0} rough={0.7} />
        </group>
      ))}
      <Boxes boxes={s.POWER_FINS}><meshStandardMaterial color="#3b4047" roughness={0.6} /></Boxes>

      <Block at={[8.2, s.FLOOR + 0.9, -29]} size={[8.4, 0.2, 14]} r={0.06} color="#1b4a6b" metal={0.2} rough={0.5} />
      <Block at={[8.2, s.FLOOR + 2, -27]} size={[4.4, 2, 4.4]} color="#5b626b" metal={0.8} rough={0.36} />
      <Block at={[8.2, s.FLOOR + 1.9, -35.4]} size={[7.4, 1.6, 2.6]} color="#b4bac1" metal={0.85} rough={0.34} />
      <Block at={[7, s.FLOOR + 1.1, -13]} size={[4, 1.8, 4]} color="#5b626b" metal={0.8} rough={0.36} />
    </>
  )
}

/** The PowerEdge R9810, drawn as an illustration. Anything but the front view takes the lid off. */
export function Server({ view, still }: { view: ServerView; still: boolean }) {
  return (
    <group>
      <Block at={[0, -s.H / 2 + 0.12, 0]} size={[s.W, 0.26, s.D]} r={0.08} color="#4a4f56" metal={0.7} rough={0.45} />
      {[-1, 1].map((side) => (
        <Block key={side} at={[side * (s.W / 2 - 0.12), 0, 0]} size={[0.26, s.H, s.D]} r={0.08} color="#c6cbd1" metal={0.8} rough={0.38} />
      ))}
      <Block at={[0, 0, s.REAR + 0.15]} size={[s.W, s.H, 0.3]} r={0.08} color="#aab0b7" metal={0.8} rough={0.4} />
      <Front />
      <Inside />
      <Lid open={view !== 'front'} still={still} />
      <Marker at={[0, s.FLOOR + 0.2, s.CPU_Z]} size={[11.6, 13.4]} on={view === 'xeon'} still={still} />
      <Marker at={[s.CARD_X, s.FLOOR + 6.2, s.CARD_Z]} size={[13, 28.4]} on={view === 'gpu'} still={still} />
    </group>
  )
}

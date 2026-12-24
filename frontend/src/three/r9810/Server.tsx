/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { useFrame, useThree } from '@react-three/fiber'
import { use, useEffect, useMemo, useRef } from 'react'
import { BoxGeometry, MathUtils, Matrix4, MeshBasicMaterial, Quaternion, Vector3, type Group } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { useSceneTheme } from '../../theme/scene'
import { InstalledCard } from '../crescent-island/InstalledCard'
import { loadMarkings } from '../crescent-island/markings'
import { PartLabel } from '../crescent-island/PartLabel'
import type { Triple } from '../solids'
import { serverParts } from './build'
import { SERVER_LABELS } from './labels'
import { BOARD, CARD, CPU, FRONT } from './layout'
import { loadWordmark } from './textures'
import type { ServerView } from './views'

// The card lies flat: its face up, its bracket at the rear of the server.
const LYING = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(new Vector3(0, 0, 1), new Vector3(1, 0, 0), new Vector3(0, 1, 0)))

/** A Dell-blue outline around the part being talked about. */
function Marker({ at, size, on, still }: { at: Triple; size: readonly [number, number]; on: boolean; still: boolean }) {
  const group = useRef<Group>(null)
  const invalidate = useThree((state) => state.invalidate)
  const { accent } = useSceneTheme()
  const [w, d] = size
  // One merged mesh, so it shares a shader with the status lights and nothing compiles when it appears.
  const outline = useMemo(() => {
    const bar = (width: number, depth: number, x: number, z: number) => new BoxGeometry(width, 0.3, depth).translate(x, 0.15, z)
    return mergeGeometries([bar(w + 0.3, 0.3, 0, d / 2), bar(w + 0.3, 0.3, 0, -d / 2), bar(0.3, d - 0.3, w / 2, 0), bar(0.3, d - 0.3, -w / 2, 0)])
  }, [w, d])
  const goal = on ? 1 : 0
  useEffect(() => invalidate(), [goal, accent, invalidate])
  useFrame((state, delta) => {
    if (!group.current) return
    const now = group.current.scale.y
    const damped = still ? goal : MathUtils.damp(now, goal, 5, Math.min(delta, 1 / 30))
    const next = Math.abs(damped - goal) < 0.004 ? goal : damped
    group.current.scale.y = Math.max(next, 0.0001)
    group.current.visible = next > 0.01
    if (next !== goal) state.invalidate()
  })
  return (
    <group ref={group} position={at} scale-y={0.0001} visible={false}>
      <mesh geometry={outline}>
        <meshBasicMaterial color={accent} toneMapped={false} />
      </mesh>
    </group>
  )
}

function Lid({ open, still }: { open: boolean; still: boolean }) {
  const group = useRef<Group>(null)
  const invalidate = useThree((state) => state.invalidate)
  const progress = useRef(open ? 1 : 0)
  // Shadows are drawn only when something moved: on the first frames, and while the lid travels.
  const shadowFrames = useRef(3)
  const goal = open ? 1 : 0
  useEffect(() => invalidate(), [goal, invalidate])
  useFrame((state, delta) => {
    if (!group.current) return
    const before = progress.current
    const next = still ? goal : MathUtils.damp(before, goal, 3, Math.min(delta, 1 / 30))
    const p = (progress.current = Math.abs(next - goal) < 0.002 ? goal : next)
    group.current.position.set(0, p * 22, -p * 46)
    group.current.visible = p < 0.97
    // Two servers can share these materials, so each sets the opacity it needs before it draws.
    const opacity = 1 - MathUtils.smoothstep(p, 0.35, 0.95)
    for (const [, material] of serverParts().lid) material.opacity = opacity
    if (p !== before) shadowFrames.current = 2
    if (shadowFrames.current > 0) {
      shadowFrames.current--
      state.gl.shadowMap.needsUpdate = true
      state.invalidate()
    }
  })
  return (
    <group ref={group}>
      {serverParts().lid.map(([geometry, material]) => <mesh key={geometry.uuid} geometry={geometry} material={material} castShadow receiveShadow />)}
    </group>
  )
}

/** The PowerEdge R9810, drawn as an illustration. Anything but the front view takes the lid off. */
export function Server({ view, still }: { view: ServerView; still: boolean }) {
  const wordmark = use(loadWordmark())
  // The printed labels need the fonts that come with the card's markings.
  use(loadMarkings())
  return (
    <group>
      {serverParts().body.map(([geometry, material]) => {
        // Lights glow by themselves. Leaving shadows off also spares them a heavier shader.
        const solid = !(material instanceof MeshBasicMaterial)
        return <mesh key={geometry.uuid} geometry={geometry} material={material} castShadow={solid} receiveShadow={solid} />
      })}
      <mesh position={[0, 0, FRONT + 2.05]}>
        <planeGeometry args={[4.9, 1.64]} />
        <meshBasicMaterial map={wordmark} transparent toneMapped={false} />
      </mesh>
      <group position={[CARD.x, CARD.y, CARD.z]} quaternion={LYING}><InstalledCard /></group>
      <Lid open={view !== 'front'} still={still} />
      <Marker at={[CPU.x, BOARD.y + 6.7, CPU.z]} size={[10.2, 15.8]} on={view === 'xeon'} still={still} />
      <Marker at={[CARD.x + 0.75, 4, CARD.z - 1.8]} size={[11.6, 27.6]} on={view === 'gpu'} still={still} />
      {SERVER_LABELS[view].map(({ at, rise, side, ...label }) => <PartLabel key={`${view} ${label.name}`} label={label} at={at} rise={rise} side={side} />)}
    </group>
  )
}

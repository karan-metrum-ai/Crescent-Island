/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import { MathUtils, Vector3, type PerspectiveCamera } from 'three'
import { useStillness } from '../../hooks/useMedia'
import { useSceneTheme } from '../../theme/scene'
import { SceneCanvas } from '../SceneCanvas'
import { Server } from './Server'
import { H } from './layout'
import { floorShadow } from './textures'
import { SHOTS, type ServerView } from './views'

const FOV = 24
const TURN_LIMIT = { yaw: 0.9, pitch: 0.35 }

/** Glides between shots. Dragging turns the server a little around the current one. */
function CameraRig({ view, still }: { view: ServerView; still: boolean }) {
  const size = useThree((state) => state.size)
  const element = useThree((state) => state.gl.domElement)
  const invalidate = useThree((state) => state.invalidate)
  const drag = useRef({ yaw: 0, pitch: 0 })
  const rig = useRef<{ yaw: number; pitch: number; distance: number; target: Vector3 } | null>(null)
  useEffect(() => {
    drag.current = { yaw: 0, pitch: 0 }
    invalidate()
  }, [view, size, invalidate])

  useEffect(() => {
    let last: { x: number; y: number } | null = null
    const down = (event: PointerEvent) => {
      last = { x: event.clientX, y: event.clientY }
      element.setPointerCapture(event.pointerId)
    }
    const move = (event: PointerEvent) => {
      if (!last) return
      const { yaw, pitch } = drag.current
      drag.current = {
        yaw: MathUtils.clamp(yaw - (event.clientX - last.x) * 0.006, -TURN_LIMIT.yaw, TURN_LIMIT.yaw),
        pitch: MathUtils.clamp(pitch + (event.clientY - last.y) * 0.004, -TURN_LIMIT.pitch, TURN_LIMIT.pitch),
      }
      last = { x: event.clientX, y: event.clientY }
      invalidate()
    }
    const up = () => (last = null)
    element.addEventListener('pointerdown', down)
    element.addEventListener('pointermove', move)
    element.addEventListener('pointerup', up)
    element.addEventListener('pointercancel', up)
    return () => {
      element.removeEventListener('pointerdown', down)
      element.removeEventListener('pointermove', move)
      element.removeEventListener('pointerup', up)
      element.removeEventListener('pointercancel', up)
    }
  }, [element, invalidate])

  useFrame(({ camera, invalidate: again }, delta) => {
    const { from, target, fit } = SHOTS[view]
    const [x, y, z] = from
    const goal = {
      yaw: Math.atan2(x, z) + drag.current.yaw,
      pitch: MathUtils.clamp(Math.atan2(y, Math.hypot(x, z)) + drag.current.pitch, 0.08, 1.5),
      distance: Math.max(fit[1], fit[0] / (size.width / size.height)) / (2 * Math.tan(MathUtils.degToRad(FOV / 2))) + 20,
      target: new Vector3(...target),
    }
    const now = (rig.current ??= { ...goal, target: goal.target.clone() })
    const ease = (from: number, to: number) => (still ? to : MathUtils.damp(from, to, 3, Math.min(delta, 1 / 30)))
    now.yaw = ease(now.yaw, goal.yaw)
    now.pitch = ease(now.pitch, goal.pitch)
    now.distance = ease(now.distance, goal.distance)
    now.target.set(ease(now.target.x, goal.target.x), ease(now.target.y, goal.target.y), ease(now.target.z, goal.target.z))
    const flat = Math.cos(now.pitch) * now.distance
    camera.position.set(now.target.x + Math.sin(now.yaw) * flat, now.target.y + Math.sin(now.pitch) * now.distance, now.target.z + Math.cos(now.yaw) * flat)
    camera.lookAt(now.target)
    // A tight depth range around the server keeps surfaces that lie close together from flickering.
    const lens = camera as PerspectiveCamera
    lens.near = Math.max(5, now.distance - 80)
    lens.far = now.distance + 130
    lens.updateProjectionMatrix()
    const left = Math.abs(now.yaw - goal.yaw) + Math.abs(now.pitch - goal.pitch) + (Math.abs(now.distance - goal.distance) + now.target.distanceTo(goal.target)) / 100
    if (left > 0.0005) again()
  })
  return null
}

/** Soft shadow under the server, painted once. */
function Table() {
  const [shadow] = useState(floorShadow)
  const strength = useSceneTheme().shadow
  return (
    <mesh position={[0, -H / 2 - 0.4, 0]} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[84, 118]} />
      <meshBasicMaterial map={shadow} transparent opacity={strength} depthWrite={false} toneMapped={false} />
    </mesh>
  )
}

export default function ServerScene({ view }: { view: ServerView }) {
  const still = useStillness()
  return (
    <SceneCanvas camera={{ fov: FOV }} shadows="percentage">
      <CameraRig view={view} still={still} />
      <directionalLight castShadow position={[-34, 84, 40]} intensity={1.7} shadow-mapSize={[2048, 2048]} shadow-normalBias={0.08} shadow-bias={-0.0004}>
        <orthographicCamera attach="shadow-camera" args={[-52, 52, 52, -52, 30, 170]} />
      </directionalLight>
      <Table />
      <Server view={view} still={still} />
    </SceneCanvas>
  )
}

/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { Environment, Lightformer } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { useSceneTheme } from '../theme/scene'

/** Soft studio light shared by every model. The theme sets how bright the room is and how strong the rim light. */
export function Studio() {
  const { theme, rim, rimStrength, roomLight } = useSceneTheme()
  const invalidate = useThree((state) => state.invalidate)
  // The light panels mount after the first capture, so draw a few more frames to pick them up.
  useEffect(() => {
    const frame = requestAnimationFrame(() => invalidate(30))
    return () => cancelAnimationFrame(frame)
  }, [invalidate, theme])
  useFrame(({ scene }) => {
    scene.environmentIntensity = roomLight
  })
  return (
    <>
      <Environment resolution={512} frames={4}>
        <color attach="background" args={['#b9bec6']} />
        <Lightformer form="rect" intensity={3.2} position={[0, 30, 6]} rotation-x={Math.PI / 2} scale={[60, 24, 1]} />
        <Lightformer form="rect" intensity={2.4} position={[34, 8, 26]} target={[0, 0, 0]} scale={[22, 30, 1]} />
        <Lightformer form="rect" intensity={1.1} position={[-36, 6, 12]} target={[0, 0, 0]} scale={[16, 30, 1]} />
        <Lightformer form="rect" color="#1c1e22" intensity={1} position={[-8, -8, 40]} target={[0, 0, 0]} scale={[40, 24, 1]} />
      </Environment>
      <directionalLight position={[40, 26, -50]} color={rim} intensity={rimStrength} />
    </>
  )
}

/** Lowers the resolution one step when a run of frames comes out slow. */
export function Steady() {
  const run = useRef({ frames: 0, time: 0 })
  useFrame(({ viewport, setDpr }, delta) => {
    // A long gap means the scene was resting, not that it was slow.
    if (delta > 0.2) {
      run.current = { frames: 0, time: 0 }
      return
    }
    run.current.frames++
    run.current.time += delta
    if (run.current.frames < 30) return
    if (run.current.time / 30 > 1 / 40 && viewport.dpr > 1) setDpr(Math.max(1, viewport.dpr * 0.75))
    run.current = { frames: 0, time: 0 }
  })
  return null
}

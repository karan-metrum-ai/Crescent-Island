/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { Environment, Lightformer } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'

/** Soft studio light shared by every model. */
export function Studio() {
  const invalidate = useThree((state) => state.invalidate)
  // The light panels mount after the first capture, so draw a few more frames to pick them up.
  useEffect(() => {
    const frame = requestAnimationFrame(() => invalidate(30))
    return () => cancelAnimationFrame(frame)
  }, [invalidate])
  return (
    <Environment resolution={512} frames={4}>
      <color attach="background" args={['#b9bec6']} />
      <Lightformer form="rect" intensity={3.2} position={[0, 30, 6]} rotation-x={Math.PI / 2} scale={[60, 24, 1]} />
      <Lightformer form="rect" intensity={2.4} position={[34, 8, 26]} target={[0, 0, 0]} scale={[22, 30, 1]} />
      <Lightformer form="rect" intensity={1.1} position={[-36, 6, 12]} target={[0, 0, 0]} scale={[16, 30, 1]} />
      <Lightformer form="rect" color="#1c1e22" intensity={1} position={[-8, -8, 40]} target={[0, 0, 0]} scale={[40, 24, 1]} />
    </Environment>
  )
}

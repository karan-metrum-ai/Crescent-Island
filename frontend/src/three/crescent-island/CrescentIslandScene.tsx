/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { ContactShadows, OrbitControls } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useRef } from 'react'
import { MathUtils } from 'three'
import { useStillness } from '../../hooks/useMedia'
import { Studio } from '../Studio'
import { CrescentIslandCard } from './CrescentIslandCard'

const FOV = 26
// Width and height, in centimetres, that must stay visible.
const CLOSED_VIEW = [38, 24] as const
const OPEN_VIEW = [54, 30] as const

/** Keeps the whole card in frame at any aspect ratio, without fighting the viewer's rotation. */
function Framing({ open, still }: { open: boolean; still: boolean }) {
  const aspect = useThree((state) => state.size.width / state.size.height)
  const invalidate = useThree((state) => state.invalidate)
  const settled = useRef(false)
  const [width, height] = open ? OPEN_VIEW : CLOSED_VIEW
  const goal = Math.max(height, width / aspect) / (2 * Math.tan(MathUtils.degToRad(FOV / 2)))
  useEffect(() => invalidate(), [goal, invalidate])
  useFrame(({ camera, invalidate: again }, delta) => {
    const now = camera.position.length()
    const next = still || !settled.current ? goal : MathUtils.damp(now, goal, 3.2, Math.min(delta, 1 / 30))
    settled.current = true
    camera.position.setLength(Math.abs(goal - next) < 0.02 ? goal : next)
    if (camera.position.length() !== goal && Math.abs(goal - next) >= 0.02) again()
  })
  return null
}

export default function CrescentIslandScene({ open }: { open: boolean }) {
  const still = useStillness()
  return (
    <Canvas
      camera={{ position: [-34, 24, 56], fov: FOV, near: 1, far: 400 }}
      dpr={[1, 2]}
      frameloop="demand"
      fallback={<p>This browser cannot show the 3D model.</p>}
    >
      <Suspense fallback={null}>
        <Studio />
        <directionalLight position={[10, 30, 24]} intensity={1.1} />
        <CrescentIslandCard open={open} still={still} />
        <ContactShadows position={[0, -7.2, 0]} scale={90} far={16} blur={2.2} opacity={0.42} resolution={512} />
      </Suspense>
      <Framing open={open} still={still} />
      <OrbitControls enablePan={false} enableZoom={false} enableDamping={!still} minPolarAngle={0.5} maxPolarAngle={1.75} />
    </Canvas>
  )
}

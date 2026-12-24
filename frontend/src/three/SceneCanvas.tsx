/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { Canvas, useThree, type CanvasProps } from '@react-three/fiber'
import { Suspense, useEffect, useState, type ReactNode } from 'react'
import { Steady, Studio } from './Studio'
import styles from './SceneCanvas.module.css'

/**
 * The canvas behind every 3D model. It draws only when something changes, keeps its shadow map until
 * told otherwise, and prepares all shaders in the background before showing the first frame.
 */
interface Props {
  children: ReactNode
  camera: CanvasProps['camera']
  shadows?: CanvasProps['shadows']
}

export function SceneCanvas(props: Props) {
  const [life, setLife] = useState(0)
  return <Scene key={life} {...props} onRestored={() => setLife(life + 1)} />
}

function Scene({ children, camera, shadows, onRestored }: Props & { onRestored: () => void }) {
  const [ready, setReady] = useState(false)
  return (
    <Canvas
      className={styles.canvas}
      data-ready={ready || undefined}
      camera={camera}
      dpr={[1, 2]}
      frameloop={ready ? 'demand' : 'never'}
      shadows={shadows}
      gl={{ powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.shadowMap.autoUpdate = false
        // The browser can drop a graphics context at any time. Reflections and shadows are drawn once and
        // would come back empty, so the whole scene starts again.
        gl.domElement.addEventListener('webglcontextrestored', onRestored)
      }}
    >
      <Steady />
      <Suspense fallback={null}>
        <Studio />
        {children}
        <Warmup ready={ready} onReady={setReady} />
      </Suspense>
    </Canvas>
  )
}

/** Mounts once the model has loaded. Compiling on first use would freeze the page for up to a second. */
function Warmup({ ready, onReady }: { ready: boolean; onReady: (ready: true) => void }) {
  const gl = useThree((state) => state.gl)
  const scene = useThree((state) => state.scene)
  const camera = useThree((state) => state.camera)
  const invalidate = useThree((state) => state.invalidate)
  useEffect(() => {
    let mounted = true
    const show = () => {
      if (mounted) onReady(true)
    }
    gl.compileAsync(scene, camera).then(show, show)
    return () => {
      mounted = false
    }
  }, [gl, scene, camera, onReady])
  useEffect(() => {
    if (ready) invalidate(30)
  }, [ready, invalidate])
  return null
}

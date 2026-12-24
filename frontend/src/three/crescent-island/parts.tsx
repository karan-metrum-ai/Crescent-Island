/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { Object3D, type InstancedMesh, type Texture } from 'three'

export type Triple = readonly [number, number, number]
export interface Box {
  at: Triple
  size: Triple
  /** Rotation about z, in radians. */
  turn?: number
}

const helper = new Object3D()

/** Many boxes of one material in a single draw call. */
export function Boxes({ boxes, children }: { boxes: readonly Box[]; children: ReactNode }) {
  const mesh = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const target = mesh.current
    if (!target) return
    boxes.forEach(({ at, size, turn = 0 }, i) => {
      helper.position.set(...at)
      helper.rotation.set(0, 0, turn)
      helper.scale.set(...size)
      helper.updateMatrix()
      target.setMatrixAt(i, helper.matrix)
    })
    target.instanceMatrix.needsUpdate = true
    target.computeBoundingSphere()
  }, [boxes])
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, boxes.length]}>
      <boxGeometry />
      {children}
    </instancedMesh>
  )
}

/** A printed mark that sits just above a surface. `lift` pulls it forward in depth: leave it off if anything can cover the mark. */
export function Mark({ map, at, size, flat = false, lift = true }: { map: Texture; at: Triple; size: readonly [number, number]; flat?: boolean; lift?: boolean }) {
  return (
    <mesh position={at} rotation={[flat ? -Math.PI / 2 : 0, 0, 0]}>
      <planeGeometry args={[size[0], size[1]]} />
      <meshStandardMaterial map={map} transparent metalness={0.35} roughness={0.4} polygonOffset={lift} polygonOffsetFactor={-2} />
    </mesh>
  )
}

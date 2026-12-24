/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { use } from 'react'
import { MeshStandardMaterial, Matrix4, type BufferGeometry, type Material } from 'three'
import { fins } from '../r9810/textures'
import { Pile } from '../solids'
import { loadMarkings } from './markings'
import { Mark } from './parts'
import { LENGTH, PCB_FRONT, SHROUD_FRONT, boardGeometry, bracketGeometry, shroudBottom, shroudFace, shroudTop } from './shapes'

type Kind = 'shell' | 'dark' | 'fins'

let built: [BufferGeometry, Material][] | undefined

/** The closed card as three merged meshes. Nothing hidden under the cover is drawn. */
function cardParts() {
  if (built) return built
  const p = new Pile<Kind>()
  const at = (x: number, y: number, z: number) => new Matrix4().makeTranslation(x, y, z)
  p.add('shell', '#6a6a68', shroudFace.clone(), at(0, 0, SHROUD_FRONT - 0.17))
  for (const wall of [shroudTop, shroudBottom]) p.add('shell', '#5c5c5a', wall.clone(), at(0, 0, PCB_FRONT + 0.1))
  p.add('dark', '#15191d', boardGeometry.clone())
  p.add('dark', '#1b1b1c', bracketGeometry.clone(), new Matrix4().makeRotationY(-Math.PI / 2))
  p.box('dark', '#1b1b1c', [LENGTH / 2, 6, -0.12], [LENGTH - 0.3, 9.4, 0.16])
  p.box('dark', '#1b1b1c', [4.5, 11.01, 1.65], [8.75, 0.06, 2.7])
  p.box('dark', '#1f35c7', [4.5, 11.02, 3.18], [8.75, 0.08, 0.32])
  p.box('dark', '#1f35c7', [25.1, 11.02, 3.18], [3.1, 0.08, 0.32])
  p.box('fins', '#a9adb1', [13.6, 5.6, 1.85], [25.4, 8.8, 3], { fins: { axis: 1, pitch: 0.29 } })
  const look = {
    shell: new MeshStandardMaterial({ vertexColors: true, metalness: 0.6, roughness: 0.5 }),
    dark: new MeshStandardMaterial({ vertexColors: true, metalness: 0.2, roughness: 0.55 }),
    fins: new MeshStandardMaterial({ vertexColors: true, metalness: 0.5, roughness: 0.55, map: fins() }),
  }
  return (built = p.merge().map(([kind, geometry]) => [geometry, look[kind]]))
}

/** Intel GPU D270 as seen inside a server: cover on, centred like `CrescentIslandCard`. */
export function InstalledCard() {
  const marks = use(loadMarkings())
  const face = SHROUD_FRONT + 0.02
  return (
    <group position={[-15.2, -5.2, -1.8]}>
      {cardParts().map(([geometry, material]) => <mesh key={geometry.uuid} geometry={geometry} material={material} castShadow receiveShadow />)}
      <Mark map={marks.logoFoil} at={[4.05, 2.35, face]} size={[3.4, 1.34]} lift={false} />
      <Mark map={marks.model} at={[19.6, 7.8, face]} size={[12.4, 4.24]} lift={false} />
    </group>
  )
}

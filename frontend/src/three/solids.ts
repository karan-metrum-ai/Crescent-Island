/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { BoxGeometry, BufferAttribute, Color, Matrix4, Quaternion, Euler, Vector3, type BufferGeometry } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export type Triple = readonly [number, number, number]

interface Options {
  /** Edge radius. Leave it out for small parts: a plain box has a tenth of the triangles. */
  r?: number
  turn?: Triple
  /** Runs a stripe texture along this axis, for fins. One fin per `pitch`. */
  fins?: { axis: 0 | 1 | 2; pitch: number }
}

const color = new Color()
const place = new Matrix4()

/**
 * Collects static parts and merges them into one geometry per material, so a machine with a thousand
 * parts costs a few draw calls. Each part keeps its own colour as a vertex colour.
 */
export class Pile<M extends string> {
  private readonly parts = new Map<M, BufferGeometry[]>()
  private readonly shade: (y: number) => number

  /** `shade` darkens a point by its height, which stands in for the light lost deep inside a case. */
  constructor(shade: (y: number) => number = () => 1) {
    this.shade = shade
  }

  box(material: M, tint: string, at: Triple, size: Triple, { r = 0, turn = [0, 0, 0], fins }: Options = {}) {
    const geometry = r ? new RoundedBoxGeometry(...size, 2, Math.min(r, Math.min(...size) / 2 - 0.001)) : new BoxGeometry(...size)
    place.compose(new Vector3(...at), new Quaternion().setFromEuler(new Euler(...turn)), new Vector3(1, 1, 1))
    return this.add(material, tint, geometry, place, fins)
  }

  add(material: M, tint: string, source: BufferGeometry, matrix?: Matrix4, fins?: Options['fins']) {
    const geometry = source.index ? source.toNonIndexed() : source.clone()
    source.dispose()
    if (matrix) geometry.applyMatrix4(matrix)
    const at = geometry.getAttribute('position')
    const normal = geometry.getAttribute('normal')
    const tints = new Float32Array(at.count * 3)
    const uv = new Float32Array(at.count * 2)
    color.set(tint)
    for (let i = 0; i < at.count; i++) {
      const point = [at.getX(i), at.getY(i), at.getZ(i)]
      const light = this.shade(point[1])
      tints.set([color.r * light, color.g * light, color.b * light], i * 3)
      if (fins) uv.set([point[fins.axis] / fins.pitch, 0.5], i * 2)
      else {
        // World-size texture coordinates, taken from whichever way the surface faces.
        const [x, y, z] = [Math.abs(normal.getX(i)), Math.abs(normal.getY(i)), Math.abs(normal.getZ(i))]
        const [u, v] = y >= x && y >= z ? [point[0], point[2]] : x >= z ? [point[1], point[2]] : [point[0], point[1]]
        uv.set([u / 24, v / 24], i * 2)
      }
    }
    for (const name of Object.keys(geometry.attributes)) if (name !== 'position' && name !== 'normal') geometry.deleteAttribute(name)
    geometry.setAttribute('color', new BufferAttribute(tints, 3))
    geometry.setAttribute('uv', new BufferAttribute(uv, 2))
    const list = this.parts.get(material)
    if (list) list.push(geometry)
    else this.parts.set(material, [geometry])
    return this
  }

  merge(): [M, BufferGeometry][] {
    return [...this.parts].map(([material, list]) => {
      const merged = mergeGeometries(list)
      list.forEach((part) => part.dispose())
      merged.computeBoundingSphere()
      return [material, merged]
    })
  }
}

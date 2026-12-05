import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export function mergeStatic(group) {
  group.updateMatrixWorld(true)
  const byMaterial = new Map()
  const keep = []
  group.traverse((object) => {
    if (!object.isMesh || Array.isArray(object.material)) {
      if (
        object !== group &&
        (object.isPoints || object.isLight || Array.isArray(object.material))
      ) {
        keep.push(object)
      }
      return
    }
    let geometry
    if (object.geometry.index) {
      geometry = object.geometry.toNonIndexed()
    } else {
      geometry = object.geometry.clone()
    }
    geometry.applyMatrix4(object.matrixWorld)
    for (const name of Object.keys(geometry.attributes)) {
      if (!['position', 'normal', 'uv'].includes(name)) {
        geometry.deleteAttribute(name)
      }
    }
    if (!geometry.attributes.uv) {
      geometry.setAttribute(
        'uv',
        new THREE.BufferAttribute(new Float32Array(geometry.attributes.position.count * 2), 2),
      )
    }
    geometry.morphAttributes = {}
    const list = byMaterial.get(object.material) ?? []
    list.push(geometry)
    byMaterial.set(object.material, list)
  })

  const merged = new THREE.Group()
  byMaterial.forEach((geometries, material) => {
    const geometry = mergeGeometries(geometries, false)
    geometries.forEach((gradient) => gradient.dispose())
    if (geometry) {
      merged.add(new THREE.Mesh(geometry, material))
    }
  })
  for (const object of keep) {
    object.getWorldPosition(object.position)
    merged.add(object)
  }
  merged.traverse((object) => {
    object.matrixAutoUpdate = false
    object.updateMatrix()
  })
  return merged
}


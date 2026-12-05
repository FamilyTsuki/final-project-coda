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

export function createLightPool(scene, root, size) {
  root.updateMatrixWorld(true)
  const sources = []
  root.traverse((object) => {
    if (object.isPointLight) {
      sources.push({ light: object, position: object.getWorldPosition(new THREE.Vector3()), d: 0 })
    }
  })
  for (const { light } of sources) light.removeFromParent()

  const slots = Array.from({ length: Math.min(size, sources.length) }, (_, itemIndex) => {
    const light = new THREE.PointLight()
    scene.add(light)
    return { light, source: sources[itemIndex], weight: 1 }
  })
  const FADE_SPEED = 4

  const weighted = new THREE.Vector3()
  let started = false
  return {
    update(focus, dt, instant = false) {
      instant ||= !started
      started = true
      for (const source of sources) {
        weighted.subVectors(source.position, focus)
        weighted.y *= 2
        source.d = weighted.lengthSq()
      }
      const wanted = [...sources].sort((first, second) => first.d - second.d).slice(0, slots.length)
      const waiting = wanted.filter((source) => !slots.some((slot) => slot.source === source))
      for (const slot of slots) {
        const keep = wanted.includes(slot.source)
        if (!keep && waiting.length && (instant || slot.weight <= 0)) {
          slot.source = waiting.shift()
          if (instant) {
            slot.weight = 1
          } else {
            slot.weight = 0
          }
        }
        let target = 0
        if (wanted.includes(slot.source)) {
          target = 1
        }
        let step = dt * FADE_SPEED
        if (instant) {
          step = 1
        }
        slot.weight = Math.min(1, Math.max(0, slot.weight + Math.sign(target - slot.weight) * step))

        const { light: src, position } = slot.source
        slot.light.position.copy(position)
        slot.light.color.copy(src.color)
        slot.light.intensity = src.intensity * slot.weight
        slot.light.distance = src.distance
        slot.light.decay = src.decay
      }
    },
  }
}

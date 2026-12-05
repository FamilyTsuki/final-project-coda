import * as THREE from 'three'
import { BUNKER } from '../config.js'
import { meshDistance } from '../shapes.js'
import { SULFUR_THRESHOLD } from '../../state/sulfur.js'
import {
  at,
  createBoiler,
  createBottle,
  createCan,
  createChair,
  createConsole,
  createFurnace,
  createGear,
  createPlaque,
  createShelf,
  createSteam,
  createSulfurGauge,
  createTable,
} from './props.js'

const SIDE_X = (BUNKER.side[0] + BUNKER.side[1]) / 2
const Z1 = BUNKER.sectionZ - BUNKER.depth
const BACK = Z1 + 0.6

function fillShelf(shelf, x, z, floorY, make, spacing) {
  const group = new THREE.Group()
  group.add(at(shelf.object, x, floorY, z))
  for (const y of shelf.levels) {
    for (let px = -1.2; px <= 1.2; px += spacing)
      group.add(at(make(), x + px, floorY + y + 0.03, z))
  }
  return group
}

const GEAR_STAGGER = 0.4

function gearTrain(specs, mats) {
  const group = new THREE.Group()
  const gears = []
  let prev = null
  for (const { radius, angle = 0, mat = 'brass', x, y, z } of specs) {
    const gear = createGear(radius, mats[mat], { depth: 0.35 })
    if (prev) {
      const distance = meshDistance(prev.radius, radius)
      let dz = -GEAR_STAGGER
      if (gears.length % 2) {
        dz = GEAR_STAGGER
      }
      gear.position.set(
        prev.gear.position.x + Math.cos(angle) * distance,
        prev.gear.position.y + Math.sin(angle) * distance,
        prev.gear.position.z + dz,
      )
    } else {
      gear.position.set(x, y, z)
    }
    let speed = 0.35
    if (prev) {
      speed = (-prev.speed * prev.radius) / radius
    }
    gears.push({ gear, speed })
    group.add(gear)
    prev = { gear, radius, speed }
  }
  return {
    object: group,
    update(dt, t, reducedMotion) {
      if (!reducedMotion) {
        for (const { gear, speed } of gears) gear.rotation.z += speed * dt
      }
    },
  }
}

export const THEMES = {
  accueil({ mats, floorY }) {
    const gradient = new THREE.Group()
    gradient.add(
      at(createPlaque('LE COMPTOIR DES CENDRES', 3.6, 0.52, mats), -2.8, floorY + 4.6, Z1 + 0.06),
    )
    gradient.add(
      fillShelf(createShelf(2.8, mats), -6.6, BACK, floorY, () => createBottle(mats), 0.4),
    )
    gradient.add(fillShelf(createShelf(2.8, mats), 1, BACK, floorY, () => createCan(mats), 0.35))
    gradient.add(at(createTable(mats), -9.4, floorY, -17.6))
    gradient.add(at(createChair(mats), -10.3, floorY, -17.6))

    gradient.add(at(createConsole(mats.screenTeal, mats), SIDE_X - 1.2, floorY, Z1 + 0.7))
    gradient.add(at(createChair(mats), SIDE_X - 1.2, floorY, -21.6))
    const gauge = createSulfurGauge(mats, SULFUR_THRESHOLD / 100)
    gauge.object.scale.setScalar(0.8)
    gradient.add(at(gauge.object, SIDE_X + 1.8, floorY, -20.5))
    return { object: gradient, gauge }
  },

  machines({ mats, floorY }) {
    const gradient = new THREE.Group()
    const train = gearTrain(
      [
        { radius: 2.4, x: -7.5, y: floorY + 3.6, z: Z1 + 0.4 },
        { radius: 1.5, angle: -0.25, mat: 'copper' },
        { radius: 1, angle: 0.7 },
      ],
      mats,
    )
    gradient.add(train.object)
    gradient.add(at(createBoiler(mats), 1.4, floorY, -21.8))
    const steam = createSteam()
    gradient.add(at(steam.object, 1.4, floorY + 6, -21.8))
    gradient.add(at(createFurnace(mats), SIDE_X, floorY, -22.6))
    return {
      object: gradient,
      update(dt, t, reducedMotion) {
        train.update(dt, t, reducedMotion)
        steam.update(dt, t, reducedMotion)
      },
    }
  },
}

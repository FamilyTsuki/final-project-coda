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


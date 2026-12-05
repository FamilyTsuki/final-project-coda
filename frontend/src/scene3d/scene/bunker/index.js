import * as THREE from 'three'
import { BUNKER, PALETTE, levelCeilingY, levelFloorY } from '../config.js'
import { lerp, smoothstep } from '../math.js'
import { FLOORS, PRODUCTS } from '../../data/catalog.js'
import { getShop } from '../../state/shop.js'
import { isTerminalFocused } from '../../state/ui.js'
import { CAMERA } from '../config.js'
import { LAYOUTS } from './layout.js'
import { createBunkerMaterials, createRoomMaterials } from './materials.js'
import { createRoomShell, createSoilFace } from './rooms.js'
import { createColumn } from './column.js'
import { createAirlock } from './airlock.js'
import { THEMES } from './themes.js'
import { APP_THEMES } from './appThemes.js'
import { createConveyor, createTerminal } from './conveyor.js'
import { createProductModel } from './products.js'
import {
  at,
  box,
  createBeacon,
  createConsole,
  createDoor,
  createLamp,
  createPipeRun,
} from './props.js'

const RED = new THREE.Color(PALETTE.alarm)
const Z1 = BUNKER.sectionZ - BUNKER.depth
const SIDE_X = (BUNKER.side[0] + BUNKER.side[1]) / 2
const ITEM_SCALE = 1.5

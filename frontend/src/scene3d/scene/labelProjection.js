import * as THREE from 'three'
import { isCatalogOpen } from '../state/ui.js'
import { BUNKER, CAMERA, levelCameraY, levelCeilingY, levelFloorY } from './config.js'
import { smoothstep } from './math.js'

const LIFT = { item: 1.05, detail: 1.2, arrow: 0.45 }
const ARROW_GAP = 1.05

import * as THREE from 'three'
import { PALETTE } from './config.js'
import { groundHeight } from './desert.js'
import { mulberry32, rand, valueNoise } from './math.js'

const LAYERS = [
  { distance: 1300, count: 10, color: PALETTE.buildings[0], heightScale: 1.5 },
  { distance: 1550, count: 9, color: PALETTE.buildings[1], heightScale: 1.75 },
  { distance: 1800, count: 8, color: PALETTE.buildings[2], heightScale: 2 },
]

const SCREEN_RANGE = [0.06, 0.85]
const SINK = 10


import * as THREE from 'three'
import { PALETTE, DOOR } from './config.js'
import { groundHeight, sandColor } from './desert.js'
import { lerp, mulberry32, rand, smoothstep, valueNoise } from './math.js'
import { gearShape } from './shapes.js'

const RING_HEIGHT = 1.2
const RING_TOP = 0.35
const PANEL_TOP = 0.2

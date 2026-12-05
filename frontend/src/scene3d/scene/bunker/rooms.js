import * as THREE from 'three'
import { BUNKER } from '../config.js'
import { groundHeight } from '../desert.js'
import { mulberry32, rand } from '../math.js'
import { mergeStatic } from '../perf.js'

const FRAME = 0.25
const FRAME_HALF_DEPTH = 0.3


import * as THREE from 'three'
import { BUNKER } from '../config.js'
import { createRoomMaterials } from './materials.js'
import { createRoomShell } from './rooms.js'
import { mergeStatic } from '../perf.js'
import {
  at,
  box,
  cyl,
  createBeacon,
  createConsole,
  createDoor,
  createLamp,
  createLocker,
  createPipeRun,
  createSandbags,
} from './props.js'

const Z1 = BUNKER.sectionZ - BUNKER.depth


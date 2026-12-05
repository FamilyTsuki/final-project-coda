import * as THREE from 'three'
import { BUNKER, OVERSEER_SCREEN } from '../config.js'
import { mergeStatic } from '../perf.js'
import {
  at,
  box,
  cyl,
  createBottle,
  createBunkBed,
  createCan,
  createChair,
  createConsole,
  createCounter,
  createCrate,
  createCurtain,
  createFurnace,
  createGear,
  createHelmet,
  createLocker,
  createShelf,
  createTable,
  createTire,
} from './props.js'

const Z1 = BUNKER.sectionZ - BUNKER.depth
const BACK = Z1 + 0.6
const LEFT_X = (BUNKER.shop[0] + BUNKER.shop[1]) / 2

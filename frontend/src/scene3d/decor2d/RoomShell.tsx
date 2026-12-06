import type { ReactNode } from 'react'
import { H, W, mix, ngon, pts, shade, type Pt } from './geometry'
export { TONES, type RoomTone } from './tones'
export { Block, Crate, Door, Screens } from './RoomFurniture'
import type { RoomTone } from './tones'

const BACK = { x0: 300, x1: 1300, bottom: 700 }
const INNER = { cx: 800, cy: 470, rx: 500, ry: 260 }
const OUTER = { cx: 800, cy: 640, rx: 920, ry: 760 }

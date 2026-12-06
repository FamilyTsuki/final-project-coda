import type { ReactNode } from 'react'
import { H, W } from './geometry'
import { Surface } from './rooms/SurfaceRoom'
import { Comptoir, Dortoirs, Expeditions, Sas } from './rooms/ServiceRooms'
import { Archives, Commandement, Radio } from './rooms/CommandRooms'
import { Machines, Superviseur } from './rooms/MachinesRoom'

export type Room =
  | 'surface'
  | 'comptoir'
  | 'sas'
  | 'expeditions'
  | 'dortoirs'
  | 'commandement'
  | 'radio'
  | 'archives'
  | 'machines'
  | 'superviseur'

export const ROOMS: Record<Room, () => ReactNode> = {
  surface: Surface,
  comptoir: Comptoir,
  sas: Sas,
  expeditions: Expeditions,
  dortoirs: Dortoirs,
  commandement: Commandement,
  radio: Radio,
  archives: Archives,
  machines: Machines,
  superviseur: Superviseur,
}

export function Atmosphere() {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="decor2d__atmosphere">
      <defs>
        <radialGradient id="decor2d-vignette" cx="0.5" cy="0.45" r="0.75">
          <stop offset="0.55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.6" />
        </radialGradient>
        <filter id="decor2d-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves="2"
            stitchTiles="stitch"
          />
          <feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.35  0 0 0 0 0.2  0 0 0 0.5 0" />
        </filter>
      </defs>
      <rect width={W} height={H} fill="url(#decor2d-vignette)" />
      <rect width={W} height={H} filter="url(#decor2d-grain)" opacity="0.12" />
    </svg>
  )
}

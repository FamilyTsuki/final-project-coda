export type RoomTone = {
  wall: string
  back: string
  floor: string
  light: string
  glow: string
}

export const TONES = {
  bunker: { wall: '#3d1d0a', back: '#2b1407', floor: '#5d3515', light: '#a0632c', glow: '#ffb35c' },
  machines: {
    wall: '#4a1c08',
    back: '#331206',
    floor: '#4a2810',
    light: '#c95a16',
    glow: '#ff7a2a',
  },
  superviseur: {
    wall: '#1f1610',
    back: '#140d08',
    floor: '#2a1d12',
    light: '#4a6a4a',
    glow: '#6affb0',
  },
} satisfies Record<string, RoomTone>

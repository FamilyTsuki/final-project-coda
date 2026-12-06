export const W = 1600
export const H = 900

export type Pt = readonly [number, number]

export const pts = (list: readonly Pt[]) =>
  list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')

function hexToRgb(hex: string): [number, number, number] {
  const num = parseInt(hex.slice(1), 16)
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255]
}

function rgbToHex([red, green, blue]: [number, number, number]) {
  const toHex = (value: number) =>
    Math.round(Math.min(255, Math.max(0, value)))
      .toString(16)
      .padStart(2, '0')
  return `#${toHex(red)}${toHex(green)}${toHex(blue)}`
}

export function mix(first: string, second: string, ratio: number) {
  const firstRgb = hexToRgb(first)
  const secondRgb = hexToRgb(second)
  return rgbToHex(
    [0, 1, 2].map(
      (channel) => firstRgb[channel] + (secondRgb[channel] - firstRgb[channel]) * ratio,
    ) as [number, number, number],
  )
}

export function shade(hex: string, factor: number) {
  return rgbToHex(hexToRgb(hex).map((value) => value * factor) as [number, number, number])
}

export function seeded(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let mixed = state
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1)
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61)
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296
  }
}

export function gearPoints(teeth: number, inner: number, outer: number): string {
  const out: Pt[] = []
  const step = (Math.PI * 2) / teeth
  for (let index = 0; index < teeth; index++) {
    const baseAngle = index * step
    for (const [offset, radius] of [
      [0, inner],
      [0.22, outer],
      [0.5, outer],
      [0.72, inner],
    ] as const) {
      out.push([
        Math.cos(baseAngle + offset * step) * radius,
        Math.sin(baseAngle + offset * step) * radius,
      ])
    }
  }
  return pts(out)
}

export function ngon(cx: number, cy: number, radius: number, sides: number, rot = 0): string {
  return pts(
    Array.from({ length: sides }, (_, index) => {
      const angle = rot + (index / sides) * Math.PI * 2
      return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius] as Pt
    }),
  )
}

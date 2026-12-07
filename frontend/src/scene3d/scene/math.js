export const lerp = (first, second, ratio) => first + (second - first) * ratio
export const clamp = (valItem, min, max) => Math.min(max, Math.max(min, valItem))
export const smoothstep = (e0, e1, x) => {
  const ratio = clamp((x - e0) / (e1 - e0), 0, 1)
  return ratio * ratio * (3 - 2 * ratio)
}

export function mulberry32(seed) {
  let size = seed >>> 0
  return () => {
    size = (size + 0x6d2b79f5) | 0
    let ratio = Math.imul(size ^ (size >>> 15), size | 1)
    ratio ^= ratio + Math.imul(ratio ^ (ratio >>> 7), ratio | 61)
    return ((ratio ^ (ratio >>> 14)) >>> 0) / 4294967296
  }
}

export const rand = (rng, min, max) => min + rng() * (max - min)

function hash(ix, iy) {
  let height = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263)) | 0
  height = Math.imul(height ^ (height >>> 13), 1274126177)
  height ^= height >>> 16
  return (height >>> 0) / 4294967295
}

export function valueNoise(x, y) {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = x - ix
  const fy = y - iy
  const ux = fx * fx * (3 - 2 * fx)
  const uy = fy * fy * (3 - 2 * fy)
  const first = hash(ix, iy)
  const second = hash(ix + 1, iy)
  const color = hash(ix, iy + 1)
  const depth = hash(ix + 1, iy + 1)
  return lerp(lerp(first, second, ux), lerp(color, depth, ux), uy)
}

export function fbm(x, y, octaves = 4) {
  let value = 0
  let amplitude = 0.5
  let frequency = 1
  let norm = 0
  for (let index = 0; index < octaves; index++) {
    value += amplitude * valueNoise(x * frequency, y * frequency)
    norm += amplitude
    amplitude *= 0.5
    frequency *= 2
  }
  return value / norm
}

export const lerp = (first, second, ratio) => first + (second - first) * ratio
export const clamp = (valItem, min, max) => Math.min(max, Math.max(min, valItem))
export const smoothstep = (e0, e1, x) => {
  const ratio = clamp((x - e0) / (e1 - e0), 0, 1)
  return ratio * ratio * (3 - 2 * ratio)
}

export function mulberry32(seed) {
  let size = seed >>> 0
  return () => {
    s = (size + 0x6d2b79f5) | 0
    let ratio = Math.imul(size ^ (size >>> 15), size | 1)
    ratio ^= ratio + Math.imul(ratio ^ (ratio >>> 7), ratio | 61)
    return ((ratio ^ (ratio >>> 14)) >>> 0) / 4294967296
  }
}

export const rand = (rng, min, max) => min + rng() * (max - min)


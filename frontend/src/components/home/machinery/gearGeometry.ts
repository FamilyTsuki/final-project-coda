export const SPOKE_ANGLES = [0, 60, 120, 180, 240, 300]

export function buildOuterToothRingPath(
  toothCount: number,
  rootRadius: number,
  tipRadius: number,
  innerRadius: number,
): string {
  const stepAngle = (Math.PI * 2) / toothCount
  const commands: string[] = []

  for (let toothIndex = 0; toothIndex < toothCount; toothIndex++) {
    const baseAngle = toothIndex * stepAngle - Math.PI / 2

    const points: [number, number][] = [
      [rootRadius, baseAngle],
      [rootRadius, baseAngle + stepAngle * 0.14],
      [tipRadius, baseAngle + stepAngle * 0.27],
      [tipRadius, baseAngle + stepAngle * 0.55],
      [rootRadius, baseAngle + stepAngle * 0.68],
    ]

    for (let pointIndex = 0; pointIndex < points.length; pointIndex++) {
      const [radius, angle] = points[pointIndex]
      const posX = Math.cos(angle) * radius
      const posY = Math.sin(angle) * radius

      let prefix = 'L'
      if (toothIndex === 0 && pointIndex === 0) {
        prefix = 'M'
      }
      commands.push(`${prefix}${posX.toFixed(2)} ${posY.toFixed(2)}`)
    }
  }

  commands.push('Z')

  if (innerRadius > 0) {
    commands.push(
      `M0 ${-innerRadius} A${innerRadius} ${innerRadius} 0 1 0 0 ${innerRadius} A${innerRadius} ${innerRadius} 0 1 0 0 ${-innerRadius} Z`,
    )
  }

  return commands.join(' ')
}

export function buildRivetAngles(count: number, offsetDeg = 0): number[] {
  const angles: number[] = []
  for (let rivetIndex = 0; rivetIndex < count; rivetIndex++) {
    const deg = offsetDeg + (rivetIndex * 360) / count
    angles.push((deg * Math.PI) / 180)
  }
  return angles
}

export function buildInternalRackPath(
  toothCount: number,
  outerWallRadius: number,
  rootRadius: number,
  tipRadius: number,
): string {
  const stepAngle = (Math.PI * 2) / toothCount

  const commands: string[] = [
    `M0 ${-outerWallRadius} A${outerWallRadius} ${outerWallRadius} 0 1 1 0 ${outerWallRadius} A${outerWallRadius} ${outerWallRadius} 0 1 1 0 ${-outerWallRadius} Z`,
  ]

  for (let toothIndex = 0; toothIndex < toothCount; toothIndex++) {
    const baseAngle = toothIndex * stepAngle - Math.PI / 2
    const points: [number, number][] = [
      [rootRadius, baseAngle],
      [rootRadius, baseAngle + stepAngle * 0.16],
      [tipRadius, baseAngle + stepAngle * 0.3],
      [tipRadius, baseAngle + stepAngle * 0.54],
      [rootRadius, baseAngle + stepAngle * 0.68],
    ]

    for (let pointIndex = 0; pointIndex < points.length; pointIndex++) {
      const [radius, angle] = points[pointIndex]
      const posX = Math.cos(angle) * radius
      const posY = Math.sin(angle) * radius
      let prefix = 'L'
      if (toothIndex === 0 && pointIndex === 0) {
        prefix = 'M'
      }
      commands.push(`${prefix}${posX.toFixed(2)} ${posY.toFixed(2)}`)
    }
  }

  commands.push('Z')
  return commands.join(' ')
}

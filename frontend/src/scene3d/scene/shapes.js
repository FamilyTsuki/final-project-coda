import * as THREE from 'three';

// Contour d'engrenage avec un trou central
export function gearShape(teeth, outerRadius, rootRadius, holeRadius) {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const points = [
      [rootRadius, a],
      [outerRadius, a + step * 0.15],
      [outerRadius, a + step * 0.45],
      [rootRadius, a + step * 0.6],
    ];
    points.forEach(([r, angle], j) => {
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;
      if (i === 0 && j === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    });
  }
  shape.closePath();

  if (holeRadius > 0) {
    const hole = new THREE.Path();
    hole.absarc(0, 0, holeRadius, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }
  return shape;
}

// Engrenage plat face caméra (plan XY), centré en z
export function gearGeometry(radius, { teeth, depth = 0.3, hole = 0.25 } = {}) {
  const count = teeth ?? Math.max(8, Math.round(radius * 9));
  const geometry = new THREE.ExtrudeGeometry(gearShape(count, radius, radius * 0.84, radius * hole), {
    depth,
    bevelEnabled: false,
    curveSegments: 12,
  });
  geometry.translate(0, 0, -depth / 2);
  return geometry;
}

// Rayon primitif approximatif : distance entre deux engrenages qui s'engrènent
export const meshDistance = (r1, r2) => (r1 + r2) * 0.92;

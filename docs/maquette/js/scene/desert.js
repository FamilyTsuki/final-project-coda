import * as THREE from 'three';
import { PALETTE, DOOR, BUNKER } from './config.js';
import { fbm, lerp, smoothstep } from './math.js';

const DOOR_SLOPE = Math.tan(DOOR.tilt);

// Hauteur du sol en (x, z). Exportée pour poser les autres éléments dessus.
export function groundHeight(x, z) {
  const distance = Math.hypot(x, z);
  // Dunes calmes près de la caméra, plus marquées au loin
  const far = smoothstep(40, 400, distance);

  let h = (fbm(x * 0.0035 + 11, z * 0.0035 - 7, 4) - 0.5) * 36 * far;
  h += Math.sin((x * 0.6 + z) * 0.012 + fbm(x * 0.004, z * 0.004) * 5) * 6 * far;
  h += (fbm(x * 0.03, z * 0.03, 3) - 0.5) * 2.2;

  // Autour de la porte : le sol suit le plan incliné de la porte (10°)
  const doorDistance = Math.hypot(x - DOOR.x, z - DOOR.z);
  let plane = -(z - DOOR.z) * DOOR_SLOPE;
  if (plane < 0) {
    // Devant la porte, la pente s'adoucit, mais seulement hors de la porte
    plane *= lerp(1, 0.35, smoothstep(14, 28, doorDistance));
  }
  // Sol exactement plan jusqu'à 14 m de la porte (la congère s'y raccorde)
  const weight = 1 - smoothstep(14, 30, doorDistance);
  return lerp(h, plane, weight);
}

const SAND_LIGHT = new THREE.Color(PALETTE.sandLight);
const SAND_DARK = new THREE.Color(PALETTE.sandDark);

// Couleur du sable en un point du monde (partagée avec la congère sur la porte)
export function sandColor(x, z, y, target = new THREE.Color()) {
  const shade = fbm(x * 0.05 + 3, z * 0.05, 2) * 0.6 + smoothstep(-10, 15, y) * 0.4;
  return target.copy(SAND_DARK).lerp(SAND_LIGHT, shade);
}

export function createDesert() {
  const SIZE = 5000; // doit dépasser la ville la plus lointaine (1800 m)
  const SEGMENTS = 280;
  const half = SIZE / 2;

  const geometry = new THREE.PlaneGeometry(SIZE, SIZE, SEGMENTS, SEGMENTS);
  geometry.rotateX(-Math.PI / 2);

  const position = geometry.attributes.position;
  const colors = new Float32Array(position.count * 3);
  const color = new THREE.Color();

  for (let i = 0; i < position.count; i++) {
    // Grille resserrée au centre (proche caméra) et lâche au loin
    const u = position.getX(i) / half;
    const v = position.getZ(i) / half;
    const x = Math.sign(u) * u * u * half;
    const z = Math.sign(v) * v * v * half;
    const y = groundHeight(x, z);
    position.setXYZ(i, x, y, z);

    sandColor(x, z, y, color).toArray(colors, i * 3);
  }

  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.computeVertexNormals();

  const material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    flatShading: true,
    roughness: 1,
    metalness: 0,
    side: THREE.DoubleSide,
    // Coupe du bunker : tout le sol devant le plan de coupe (z > sectionZ) est retiré.
    // Depuis la surface, ce morceau est hors champ ; en descendant, on voit la tranche.
    clippingPlanes: [new THREE.Plane(new THREE.Vector3(0, 0, -1), BUNKER.sectionZ)],
  });

  const desert = new THREE.Mesh(geometry, material);
  desert.receiveShadow = true;
  return desert;
}

import * as THREE from 'three';
import { BUNKER, levelCeilingY, levelFloorY } from '../config.js';
import { clamp, smoothstep } from '../math.js';
import { createRoomShell } from './rooms.js';
import { createRoomMaterials } from './materials.js';
import { at, box, createGear, cyl } from './props.js';

// Cage d'ascenseur sous la porte : cabine qui suit la caméra, échelle, engrenages
export function createColumn(levelCount, mats) {
  const column = new THREE.Group();
  const [x0, x1] = BUNKER.column;
  const cx = (x0 + x1) / 2;
  const bottom = levelFloorY(levelCount - 1);
  const top = BUNKER.columnTop;
  const z1 = BUNKER.sectionZ - BUNKER.depth;
  const zc = BUNKER.sectionZ - BUNKER.depth / 2;

  const roomMats = createRoomMaterials({ wall: '#2e2a26', panel: '#1f1c19' });
  const rect = { x0, x1, y0: bottom, y1: top, radius: 0 };
  column.add(createRoomShell(rect, roomMats.wall, mats.floor));

  // Trappe (dessous de la porte en engrenage)
  const wheel = at(new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.07, 6, 14), mats.brass), cx, top - 0.3, zc - 1);
  wheel.rotation.x = Math.PI / 2;
  column.add(at(cyl(1.6, 1.6, 0.2, mats.iron, 16), cx, top - 0.1, zc - 1), wheel);

  // Rails de la cabine et échelle de secours le long du mur gauche
  const height = top - bottom;
  for (const x of [cx - 1.3, cx + 1.3]) column.add(at(box(0.16, height, 0.16, mats.iron), x, bottom + height / 2, z1 + 0.4));
  for (const x of [x0 + 0.25, x0 + 0.75]) column.add(at(box(0.06, height, 0.06, mats.iron), x, bottom + height / 2, BUNKER.sectionZ - 1.2));
  for (let y = bottom + 0.3; y < top; y += 0.4) {
    column.add(at(box(0.56, 0.04, 0.04, mats.iron), x0 + 0.5, y, BUNKER.sectionZ - 1.2));
  }

  // Poutres et engrenages à chaque niveau (décalés en profondeur pour ne pas se superposer)
  const gears = [];
  for (let i = 0; i < levelCount; i++) {
    column.add(at(box(x1 - x0, 0.35, 0.3, mats.iron), cx, levelCeilingY(i) + 0.75, z1 + 0.2));
    const big = createGear(0.8, mats.brass);
    big.position.set(cx + 0.6, levelFloorY(i) + 5.6, z1 + 0.35);
    const small = createGear(0.45, mats.copper);
    small.position.set(cx + 1.1, levelFloorY(i) + 6.5, z1 + 0.8);
    column.add(big, small);
    gears.push([big, 0.4], [small, -0.4 * (0.8 / 0.45)]);
  }

  // Cabine en laiton
  const cabin = new THREE.Group();
  const W = 2.4;
  const D = 4;
  cabin.add(at(box(W, 0.2, D, mats.iron), 0, 0.1, 0));
  cabin.add(at(box(W, 0.18, D, mats.iron), 0, 3.0, 0));
  for (const x of [-W / 2, W / 2]) {
    for (const z of [-D / 2 + 0.08, D / 2 - 0.08]) cabin.add(at(box(0.1, 3, 0.1, mats.brass), x, 1.5, z));
    cabin.add(at(box(0.06, 0.06, D, mats.brass), x, 1.05, 0));
  }
  cabin.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), mats.bulb), 0, 2.8, 0));
  cabin.position.set(cx + 0.3, levelFloorY(0), zc);
  column.add(cabin);

  const cableGeometry = new THREE.CylinderGeometry(0.035, 0.035, 1, 4);
  cableGeometry.translate(0, 0.5, 0);
  const cables = [-0.5, 0.5].map((dx) => {
    const cable = new THREE.Mesh(cableGeometry, mats.iron);
    cable.position.set(cx + 0.3 + dx, 0, zc);
    column.add(cable);
    return cable;
  });

  return {
    object: column,
    rect,
    update(dt, cameraY, reducedMotion) {
      // La cabine s'arrête au palier le plus proche, puis glisse vers le suivant
      const f = (levelFloorY(0) - (cameraY - 3)) / BUNKER.levelHeight;
      const base = Math.floor(f);
      const eased = base + smoothstep(0.2, 0.8, f - base);
      const y = clamp(levelFloorY(0) - eased * BUNKER.levelHeight, bottom, levelFloorY(0));
      cabin.position.y = y;
      for (const cable of cables) {
        cable.position.y = y + 3.1;
        cable.scale.y = Math.max(0.01, top - (y + 3.1));
      }
      if (!reducedMotion) for (const [gear, speed] of gears) gear.rotation.z += speed * dt;
    },
  };
}

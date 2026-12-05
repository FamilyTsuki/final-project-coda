import * as THREE from 'three';
import { gearGeometry } from '../shapes.js';
import { dotTexture, plaqueTexture } from '../textures.js';
import { lerp } from '../math.js';

// Petits constructeurs : chaque objet a son origine au sol (ou au plafond pour ce qui pend)
export const box = (w, h, d, mat) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
export const cyl = (rt, rb, h, mat, seg = 10) =>
  new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
export function at(object, x, y, z) {
  object.position.set(x, y, z);
  return object;
}

export function createLamp(mats) {
  const lamp = new THREE.Group();
  lamp.add(at(cyl(0.02, 0.02, 1, mats.iron, 4), 0, -0.5, 0));
  lamp.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.35, 8), mats.brass), 0, -1.1, 0));
  lamp.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), mats.bulb), 0, -1.3, 0));
  return lamp;
}

// Conduite horizontale de x0 à x1, avec brides
export function createPipeRun(x0, x1, mats, radius = 0.18) {
  const pipes = new THREE.Group();
  const length = x1 - x0;
  const pipe = cyl(radius, radius, length, mats.copper, 8);
  pipe.rotation.z = Math.PI / 2;
  pipe.position.x = (x0 + x1) / 2;
  pipes.add(pipe);
  for (let x = x0 + 1; x < x1; x += 2.5) {
    const flange = cyl(radius * 1.5, radius * 1.5, 0.12, mats.brass, 8);
    flange.rotation.z = Math.PI / 2;
    flange.position.x = x;
    pipes.add(flange);
  }
  return pipes;
}

export function createGear(radius, mat, options) {
  const gear = new THREE.Group();
  gear.add(new THREE.Mesh(gearGeometry(radius, options), mat));
  const hub = cyl(radius * 0.22, radius * 0.22, (options?.depth ?? 0.3) + 0.15, mat, 8);
  hub.rotation.x = Math.PI / 2;
  gear.add(hub);
  return gear;
}

// Gyrophare au plafond : faisceaux courts (restent dans la salle), visibles en alerte rouge
export function createBeacon(mats) {
  const beacon = new THREE.Group();
  beacon.add(at(cyl(0.25, 0.3, 0.15, mats.iron, 10), 0, -0.075, 0));
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 10, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
    mats.beaconGlass,
  );
  beacon.add(at(dome, 0, -0.15, 0));

  const beams = new THREE.Group();
  beams.position.y = -0.3;
  const LENGTH = 2.2;
  for (const angle of [0, Math.PI]) {
    const geometry = new THREE.ConeGeometry(0.45, LENGTH, 12, 1, true);
    geometry.translate(0, -LENGTH / 2, 0); // pointe à l'origine
    geometry.rotateZ(Math.PI / 2); // faisceau horizontal vers +X
    const beam = new THREE.Mesh(geometry, mats.beam);
    beam.rotation.y = angle;
    beams.add(beam);
  }
  beacon.add(beams);
  return { object: beacon, beams };
}

// Porte blindée à hublot (face +Z, origine au sol, centrée)
export function createDoor(mats) {
  const door = new THREE.Group();
  const W = 2.1;
  const H = 3.1;
  for (const x of [-(W / 2 + 0.12), W / 2 + 0.12]) door.add(at(box(0.24, H + 0.3, 0.25, mats.brass), x, (H + 0.3) / 2, 0));
  door.add(at(box(W + 0.48, 0.3, 0.25, mats.brass), 0, H + 0.15, 0));
  door.add(at(box(W, H, 0.12, mats.iron), 0, H / 2, 0));
  for (const y of [0.5, H - 0.5]) door.add(at(box(W, 0.14, 0.16, mats.copper), 0, y, 0.02));
  const porthole = at(new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.07, 6, 16), mats.brass), 0, H * 0.7, 0.08);
  const glass = at(cyl(0.28, 0.28, 0.04, mats.porthole, 16), 0, H * 0.7, 0.07);
  glass.rotation.x = Math.PI / 2;
  const wheel = at(new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 6, 12), mats.brass), 0.55, H * 0.42, 0.1);
  door.add(porthole, glass, wheel);
  return door;
}

export function createPlaque(text, width, height, mats) {
  const material = new THREE.MeshStandardMaterial({
    map: plaqueTexture(text, width / height),
    metalness: 0.5,
    roughness: 0.5,
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
}

// Jauge de soufre : tube de verre dont le niveau suit le taux simulé
export function createSulfurGauge(mats, threshold) {
  const H = 4;
  const gauge = new THREE.Group();
  gauge.add(at(cyl(1.0, 1.1, 0.5, mats.brass, 14), 0, 0.25, 0));

  const fluidGeometry = new THREE.CylinderGeometry(0.55, 0.55, 1, 16);
  fluidGeometry.translate(0, 0.5, 0);
  const fluid = at(new THREE.Mesh(fluidGeometry, mats.sulfur), 0, 0.5, 0);
  gauge.add(fluid);
  gauge.add(at(cyl(0.65, 0.65, H, mats.glass, 16), 0, 0.5 + H / 2, 0));

  const mark = at(new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.05, 6, 20), mats.danger), 0, 0.5 + H * threshold, 0);
  mark.rotation.x = Math.PI / 2;
  gauge.add(mark);
  gauge.add(at(cyl(0.8, 0.75, 0.3, mats.brass, 14), 0, 0.65 + H, 0));
  gauge.add(at(cyl(0.12, 0.12, 2, mats.copper, 8), 0, 1.8 + H, 0));

  // Cadran à aiguille
  const dial = new THREE.Group();
  dial.position.set(1.4, 2.4, 0.2);
  const face = cyl(0.55, 0.55, 0.1, mats.dialFace, 20);
  face.rotation.x = Math.PI / 2;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.06, 6, 20), mats.brass);
  const needleGeometry = new THREE.BoxGeometry(0.05, 0.42, 0.03);
  needleGeometry.translate(0, 0.2, 0);
  const needle = at(new THREE.Mesh(needleGeometry, mats.danger), 0, 0, 0.08);
  dial.add(face, rim, needle, at(cyl(0.05, 0.05, 2.4, mats.iron, 6), 0, -1.2, -0.1));
  gauge.add(dial);

  const plaque = createPlaque('SOUFRE', 1.6, 0.4, mats);
  gauge.add(at(plaque, 0, 0.25, 1.12));

  return {
    object: gauge,
    update(level) {
      fluid.scale.y = Math.max(0.01, level * H);
      needle.rotation.z = lerp(2.3, -2.3, level);
    },
  };
}

export function createShelf(width, mats) {
  const shelf = new THREE.Group();
  const depth = 0.8;
  const height = 3;
  for (const x of [-width / 2, width / 2]) {
    for (const z of [-depth / 2, depth / 2]) shelf.add(at(box(0.08, height, 0.08, mats.iron), x, height / 2, z));
  }
  const levels = [0.3, 1.25, 2.2];
  for (const y of levels) shelf.add(at(box(width, 0.06, depth, mats.wood), 0, y, 0));
  return { object: shelf, levels };
}

export function createBarrel(mats) {
  const barrel = new THREE.Group();
  barrel.add(at(cyl(0.42, 0.42, 1.05, mats.iron, 10), 0, 0.525, 0));
  for (const y of [0.2, 0.85]) barrel.add(at(cyl(0.44, 0.44, 0.06, mats.brass, 10), 0, y, 0));
  return barrel;
}

export function createCrate(size, mats) {
  const crate = new THREE.Group();
  crate.add(at(box(size, size, size, mats.wood), 0, size / 2, 0));
  const plank = at(box(size * 1.3, size * 0.14, 0.04, mats.woodDark), 0, size / 2, size / 2 + 0.02);
  plank.rotation.z = Math.PI / 4;
  crate.add(plank);
  return crate;
}

export const createCan = (mats) => at(cyl(0.09, 0.09, 0.2, mats.copper, 8), 0, 0.1, 0);

export function createBottle(mats) {
  const bottle = new THREE.Group();
  bottle.add(at(cyl(0.08, 0.08, 0.28, mats.bottle, 8), 0, 0.14, 0));
  bottle.add(at(cyl(0.03, 0.05, 0.12, mats.bottle, 6), 0, 0.34, 0));
  return bottle;
}

export function createHelmet(mats) {
  const helmet = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2),
    mats.brass,
  );
  return helmet;
}

export function createRifle(mats) {
  const rifle = new THREE.Group();
  rifle.add(at(box(1.6, 0.06, 0.06, mats.iron), 0.2, 0, 0));
  rifle.add(at(box(0.6, 0.16, 0.07, mats.wood), -0.75, -0.04, 0));
  return rifle;
}

export function createWeaponRack(mats) {
  const rack = new THREE.Group();
  rack.add(at(box(2.6, 2.2, 0.1, mats.woodDark), 0, 0, 0));
  for (let i = 0; i < 4; i++) {
    const rifle = createRifle(mats);
    rifle.position.set(0, 0.75 - i * 0.5, 0.1);
    rifle.rotation.z = 0.05 * (i % 2 ? 1 : -1);
    rack.add(rifle);
  }
  return rack;
}

export function createTire(mats) {
  const tire = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.18, 6, 12), mats.rubber);
  tire.rotation.x = Math.PI / 2;
  return tire;
}

export function createWaterTank(mats) {
  const tank = new THREE.Group();
  tank.add(at(cyl(1.8, 1.8, 5, mats.copper, 16), 0, 2.6, 0));
  for (const y of [0.8, 2.6, 4.4]) tank.add(at(cyl(1.85, 1.85, 0.12, mats.brass, 16), 0, y, 0));
  const wheel = at(new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.05, 6, 12), mats.brass), 0, 1, 1.9);
  tank.add(wheel, at(cyl(0.15, 0.15, 0.6, mats.iron, 8), 0, 0.3, 1.9));
  return tank;
}

export function createWorkbench(mats) {
  const bench = new THREE.Group();
  bench.add(at(box(3, 0.15, 1.2, mats.wood), 0, 1, 0));
  for (const x of [-1.4, 1.4]) for (const z of [-0.5, 0.5]) bench.add(at(box(0.1, 1, 0.1, mats.iron), x, 0.5, z));
  bench.add(at(box(0.4, 0.3, 0.3, mats.iron), 1.1, 1.22, 0.3));
  for (let i = 0; i < 5; i++) {
    const tool = at(box(0.05, 0.6, 0.02, mats.iron), -1.2 + i * 0.4, 2.2, -0.55);
    tool.rotation.z = (i % 2 ? 1 : -1) * 0.15;
    bench.add(tool);
  }
  bench.add(at(box(3, 1.2, 0.06, mats.woodDark), 0, 2.2, -0.6));
  return bench;
}

export function createBoiler(mats) {
  const boiler = new THREE.Group();
  boiler.add(at(cyl(1.6, 1.6, 0.4, mats.iron, 16), 0, 0.2, 0));
  boiler.add(at(cyl(1.4, 1.4, 4, mats.copper, 16), 0, 2.4, 0));
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.4, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), mats.copper);
  boiler.add(at(dome, 0, 4.4, 0));
  for (const y of [1.2, 2.4, 3.6]) boiler.add(at(cyl(1.45, 1.45, 0.12, mats.brass, 16), 0, y, 0));
  boiler.add(at(cyl(0.25, 0.25, 2, mats.iron, 8), 0, 6.2, 0));
  const fireDoor = at(box(0.8, 0.6, 0.1, mats.fire), 0, 0.9, 1.4);
  boiler.add(fireDoor);
  return boiler;
}

export function createFurnace(mats) {
  const furnace = new THREE.Group();
  furnace.add(at(box(2.4, 2.2, 1.8, mats.iron), 0, 1.1, 0));
  furnace.add(at(box(1.2, 0.8, 0.05, mats.fire), 0, 0.9, 0.92));
  furnace.add(at(cyl(0.3, 0.3, 4, mats.iron, 8), 0.6, 4, -0.3));
  for (let i = 0; i < 9; i++) {
    const lump = new THREE.Mesh(new THREE.DodecahedronGeometry(0.25 + (i % 3) * 0.1, 0), mats.coal);
    lump.position.set(-2 + (i % 4) * 0.35, 0.15 + Math.floor(i / 4) * 0.25, 0.8 - (i % 3) * 0.3);
    furnace.add(lump);
  }
  return furnace;
}

// Vapeur qui monte et se disperse
export function createSteam(count = 160, height = 3) {
  const positions = new Float32Array(count * 3);
  const ages = new Float32Array(count);
  for (let i = 0; i < count; i++) ages[i] = Math.random() * height;
  const geometry = new THREE.BufferGeometry();
  const attribute = new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position', attribute);
  const material = new THREE.PointsMaterial({
    color: '#e8dccb',
    size: 0.6,
    map: dotTexture(),
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;

  const seeds = Array.from({ length: count }, () => [Math.random() * 6.28, 0.6 + Math.random() * 0.6]);
  function update(dt, t, reducedMotion) {
    if (reducedMotion) return;
    for (let i = 0; i < count; i++) {
      ages[i] += dt * seeds[i][1];
      if (ages[i] > height) ages[i] = 0;
      const a = ages[i];
      positions[i * 3] = Math.sin(seeds[i][0] + t * 0.7) * a * 0.35;
      positions[i * 3 + 1] = a;
      positions[i * 3 + 2] = Math.cos(seeds[i][0]) * a * 0.3;
    }
    attribute.needsUpdate = true;
  }
  update(0, 0, false);
  return { object: points, update };
}

// ----- Mobilier ajouté pour la refonte -----

// Comptoir de boutique (face caméra, origine au sol, centré)
export function createCounter(width, mats) {
  const counter = new THREE.Group();
  counter.add(at(box(width, 1.02, 0.9, mats.wood), 0, 0.51, 0));
  counter.add(at(box(width + 0.2, 0.08, 1.0, mats.brass), 0, 1.06, 0));
  counter.add(at(box(width, 0.1, 0.04, mats.copper), 0, 0.2, 0.46));
  for (let x = -width / 2 + 0.6; x < width / 2; x += 1.2) counter.add(at(box(0.06, 0.8, 0.04, mats.woodDark), x, 0.55, 0.46));
  return counter;
}

export function createBunkBed(mats) {
  const bed = new THREE.Group();
  for (const x of [-0.95, 0.95]) for (const z of [-0.45, 0.45]) bed.add(at(box(0.06, 2.1, 0.06, mats.iron), x, 1.05, z));
  for (const y of [0.45, 1.55]) {
    bed.add(at(box(1.95, 0.08, 0.95, mats.iron), 0, y, 0));
    bed.add(at(box(1.8, 0.16, 0.85, mats.clothGreen), 0, y + 0.12, 0));
    bed.add(at(box(0.4, 0.12, 0.6, mats.paper), -0.65, y + 0.26, 0));
  }
  return bed;
}

// Rideau froissé (plis en zigzag)
export function createCurtain(width, height, mats) {
  const geometry = new THREE.PlaneGeometry(width, height, Math.max(2, Math.round(width * 4)), 1);
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setZ(i, (i % 2 ? 1 : -1) * 0.08);
  geometry.computeVertexNormals();
  const curtain = new THREE.Mesh(geometry, mats.cloth);
  curtain.position.y = height / 2;
  const group = new THREE.Group();
  group.add(curtain, at(cyl(0.025, 0.025, width + 0.3, mats.brass, 5), 0, height + 0.05, 0));
  group.children[1].rotation.z = Math.PI / 2;
  return group;
}

// Console à écrans lumineux
export function createConsole(screenMat, mats) {
  const desk = new THREE.Group();
  desk.add(at(box(2.2, 0.9, 0.8, mats.iron), 0, 0.45, 0));
  const slope = at(box(2.2, 0.08, 0.6, mats.pipeDark), 0, 0.95, 0.05);
  slope.rotation.x = 0.35;
  desk.add(slope);
  for (const x of [-0.7, 0, 0.7]) {
    desk.add(at(box(0.6, 0.45, 0.12, mats.iron), x, 1.45, -0.25));
    desk.add(at(box(0.5, 0.35, 0.02, screenMat), x, 1.45, -0.18));
  }
  for (let i = 0; i < 6; i++) desk.add(at(cyl(0.03, 0.03, 0.05, i % 2 ? mats.danger : mats.brass, 6), -0.8 + i * 0.3, 1.0, 0.25));
  return desk;
}

export function createSandbags(count, mats) {
  const bags = new THREE.Group();
  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / 4);
    const bag = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.45, 2, 6), mats.sandbag);
    bag.rotation.z = Math.PI / 2;
    bag.position.set((i % 4) * 0.62 - 0.93 + (row % 2) * 0.31, 0.18 + row * 0.33, 0);
    bags.add(bag);
  }
  return bags;
}

export function createTarget(mats) {
  const target = new THREE.Group();
  target.add(at(box(0.08, 1.4, 0.08, mats.woodDark), 0, 0.7, 0));
  const board = at(cyl(0.45, 0.45, 0.06, mats.paper, 14), 0, 1.6, 0);
  board.rotation.x = Math.PI / 2;
  target.add(board);
  for (const [r, mat] of [[0.32, mats.danger], [0.16, mats.coal]]) {
    const ring = at(cyl(r, r, 0.07, mat, 14), 0, 1.6, 0.005);
    ring.rotation.x = Math.PI / 2;
    target.add(ring);
  }
  return target;
}

// Générateur à bobines lumineuses (couleur d'accent de l'étage)
export function createGenerator(glowMat, mats) {
  const gen = new THREE.Group();
  gen.add(at(box(2.6, 0.4, 1.4, mats.iron), 0, 0.2, 0));
  const drum = at(cyl(0.8, 0.8, 2.2, mats.copper, 12), 0, 1.25, 0);
  drum.rotation.z = Math.PI / 2;
  gen.add(drum);
  const coils = [];
  for (const x of [-0.7, 0, 0.7]) {
    const coil = at(new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.07, 6, 16), glowMat), x, 1.25, 0);
    coil.rotation.y = Math.PI / 2;
    gen.add(coil);
    coils.push(coil);
  }
  gen.add(at(cyl(0.1, 0.1, 2.5, mats.iron, 6), 1.1, 2.6, 0));
  return gen;
}

export function createLocker(mats) {
  const locker = new THREE.Group();
  locker.add(at(box(0.6, 1.9, 0.5, mats.pipeDark), 0, 0.95, 0));
  for (const y of [1.6, 1.4]) locker.add(at(box(0.4, 0.03, 0.02, mats.coal), 0, y, 0.26));
  return locker;
}

export function createChair(mats) {
  const chair = new THREE.Group();
  chair.add(at(box(0.45, 0.06, 0.45, mats.wood), 0, 0.48, 0));
  chair.add(at(box(0.45, 0.5, 0.05, mats.wood), 0, 0.75, -0.2));
  for (const x of [-0.19, 0.19]) for (const z of [-0.19, 0.19]) chair.add(at(box(0.04, 0.48, 0.04, mats.iron), x, 0.24, z));
  return chair;
}

export function createTable(mats) {
  const table = new THREE.Group();
  table.add(at(box(1.4, 0.06, 0.8, mats.wood), 0, 0.85, 0));
  for (const x of [-0.6, 0.6]) for (const z of [-0.32, 0.32]) table.add(at(box(0.06, 0.85, 0.06, mats.iron), x, 0.42, z));
  return table;
}

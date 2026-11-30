import * as THREE from 'three';
import { BUNKER } from '../config.js';
import { meshDistance } from '../shapes.js';
import { SULFUR_THRESHOLD } from '../../state/sulfur.js';
import {
  at,
  createBarrel,
  createBoiler,
  createBottle,
  createBunkBed,
  createCan,
  createChair,
  createConsole,
  createCrate,
  createCurtain,
  createFurnace,
  createGear,
  createGenerator,
  createHelmet,
  createLocker,
  createPlaque,
  createSandbags,
  createShelf,
  createSteam,
  createSulfurGauge,
  createTable,
  createTarget,
  createTire,
  createWaterTank,
  createWeaponRack,
  createWorkbench,
} from './props.js';

// Décor propre à chaque étage (hors comptoir, marchand, lampes : voir index.js).
// Repère monde : boutique x ∈ [-11, 4], salle latérale x ∈ [9, 15], fond en z1 = -24.
const SIDE_X = (BUNKER.side[0] + BUNKER.side[1]) / 2;
const Z1 = BUNKER.sectionZ - BUNKER.depth;
const BACK = Z1 + 0.6; // contre le mur du fond

function fillShelf(shelf, x, z, floorY, make, spacing) {
  const group = new THREE.Group();
  group.add(at(shelf.object, x, floorY, z));
  for (const y of shelf.levels) {
    for (let px = -1.2; px <= 1.2; px += spacing) group.add(at(make(), x + px, floorY + y + 0.03, z));
  }
  return group;
}

// Engrenages qui s'entraînent : chaque roue tourne en sens inverse de la précédente
const GEAR_STAGGER = 0.4; // > épaisseur d'un engrenage (0,35) : pas de superposition

function gearTrain(specs, mats) {
  const group = new THREE.Group();
  const gears = [];
  let prev = null;
  for (const { radius, angle = 0, mat = 'brass', x, y, z } of specs) {
    const gear = createGear(radius, mats[mat], { depth: 0.35 });
    if (prev) {
      const d = meshDistance(prev.radius, radius);
      const dz = gears.length % 2 ? GEAR_STAGGER : -GEAR_STAGGER;
      gear.position.set(prev.gear.position.x + Math.cos(angle) * d, prev.gear.position.y + Math.sin(angle) * d, prev.gear.position.z + dz);
    } else {
      gear.position.set(x, y, z);
    }
    const speed = prev ? (-prev.speed * prev.radius) / radius : 0.35;
    gears.push({ gear, speed });
    group.add(gear);
    prev = { gear, radius, speed };
  }
  return {
    object: group,
    update(dt, t, reducedMotion) {
      if (!reducedMotion) for (const { gear, speed } of gears) gear.rotation.z += speed * dt;
    },
  };
}

export const THEMES = {
  // Sas d'accueil (voûte ambrée) + poste de contrôle turquoise avec la jauge de soufre
  accueil({ mats, floorY }) {
    const g = new THREE.Group();
    g.add(at(createPlaque('LE COMPTOIR DES CENDRES', 3.6, 0.52, mats), -2.8, floorY + 4.6, Z1 + 0.06));
    g.add(fillShelf(createShelf(2.8, mats), -6.6, BACK, floorY, () => createBottle(mats), 0.4));
    g.add(fillShelf(createShelf(2.8, mats), 1, BACK, floorY, () => createCan(mats), 0.35));
    g.add(at(createTable(mats), -9.4, floorY, -17.6));
    g.add(at(createChair(mats), -10.3, floorY, -17.6));

    g.add(at(createConsole(mats.screenTeal, mats), SIDE_X - 1.2, floorY, Z1 + 0.7));
    g.add(at(createChair(mats), SIDE_X - 1.2, floorY, -21.6));
    const gauge = createSulfurGauge(mats, SULFUR_THRESHOLD / 100);
    gauge.object.scale.setScalar(0.8);
    g.add(at(gauge.object, SIDE_X + 1.8, floorY, -20.5));
    return { object: g, gauge };
  },

  // Eau & vivres : étagères, tonneaux ; dortoir derrière un rideau
  vivres({ mats, floorY }) {
    const g = new THREE.Group();
    g.add(fillShelf(createShelf(2.8, mats), -6.8, BACK, floorY, () => createCan(mats), 0.35));
    g.add(fillShelf(createShelf(2.8, mats), -3.4, BACK, floorY, () => createBottle(mats), 0.4));
    g.add(fillShelf(createShelf(2.8, mats), 0, BACK, floorY, () => createCrate(0.35, mats), 0.6));
    for (const [x, z] of [[-10, -17.2], [-10.2, -18], [-9.2, -17.5]]) g.add(at(createBarrel(mats), x, floorY, z));

    g.add(at(createBunkBed(mats), SIDE_X - 0.4, floorY, Z1 + 0.6));
    g.add(at(createLocker(mats), BUNKER.side[0] + 0.5, floorY, Z1 + 0.4));
    g.add(at(createCurtain(2.4, 2.9, mats), BUNKER.side[0] + 1.3, floorY, -18.6));
    const tank = at(createWaterTank(mats), SIDE_X + 2, floorY, -19.6);
    tank.scale.setScalar(0.5);
    g.add(tank);
    return { object: g };
  },

  // Armurerie (arc rouge) + stand de tir
  armes({ mats, floorY }) {
    const g = new THREE.Group();
    g.add(at(createWeaponRack(mats), -6.6, floorY + 2.4, Z1 + 0.1));
    g.add(at(createWeaponRack(mats), 0, floorY + 2.4, Z1 + 0.1));
    const shelf = createShelf(2.4, mats);
    g.add(at(shelf.object, -3.5, floorY, BACK));
    for (const y of shelf.levels) for (const px of [-0.8, 0, 0.8]) g.add(at(createHelmet(mats), -3.5 + px, floorY + y + 0.03, BACK));
    g.add(at(createSandbags(8, mats), -9.4, floorY, -17.3));
    g.add(at(createCrate(0.9, mats), -10.2, floorY, -22.8));

    g.add(at(createTarget(mats), SIDE_X - 1.8, floorY, Z1 + 0.5));
    g.add(at(createTarget(mats), SIDE_X + 0.2, floorY, Z1 + 0.5));
    g.add(at(createSandbags(8, mats), SIDE_X, floorY, -17.6));
    return { object: g };
  },

  // Atelier (vert pâle) + salle du générateur
  pieces({ mats, floorY }) {
    const g = new THREE.Group();
    const train = gearTrain(
      [
        { radius: 1.4, x: -6.6, y: floorY + 4.6, z: Z1 + 0.3, mat: 'copper' },
        { radius: 0.9, angle: -0.5 },
        { radius: 0.6, angle: 0.8, mat: 'copper' },
      ],
      mats,
    );
    g.add(train.object);
    g.add(at(createWorkbench(mats), -2.5, floorY, Z1 + 0.8));
    for (let i = 0; i < 4; i++) g.add(at(createTire(mats), 1.4, floorY + 0.18 + i * 0.36, -22.8));
    g.add(at(createCrate(0.8, mats), -10, floorY, -17.6));

    g.add(at(createGenerator(mats.screenGreen, mats), SIDE_X, floorY, -21.5));
    return { object: g, update: train.update };
  },

  // Salle des machines (grande voûte orange) + fourneau
  machines({ mats, floorY }) {
    const g = new THREE.Group();
    const train = gearTrain(
      [
        { radius: 2.4, x: -7.5, y: floorY + 3.6, z: Z1 + 0.4 },
        { radius: 1.5, angle: -0.25, mat: 'copper' },
        { radius: 1, angle: 0.7 },
      ],
      mats,
    );
    g.add(train.object);
    g.add(at(createBoiler(mats), 1.4, floorY, -21.8));
    const steam = createSteam();
    g.add(at(steam.object, 1.4, floorY + 6, -21.8));
    g.add(at(createFurnace(mats), SIDE_X, floorY, -22.6));
    return {
      object: g,
      update(dt, t, reducedMotion) {
        train.update(dt, t, reducedMotion);
        steam.update(dt, t, reducedMotion);
      },
    };
  },
};

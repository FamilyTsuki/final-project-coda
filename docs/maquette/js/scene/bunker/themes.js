import * as THREE from 'three';
import { BUNKER } from '../config.js';
import { meshDistance } from '../shapes.js';
import { SULFUR_THRESHOLD } from '../../state/sulfur.js';
import {
  at,
  createBoiler,
  createBottle,
  createCan,
  createChair,
  createConsole,
  createFurnace,
  createGear,
  createPlaque,
  createShelf,
  createSteam,
  createSulfurGauge,
  createTable,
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

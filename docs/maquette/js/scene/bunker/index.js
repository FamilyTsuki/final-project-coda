import * as THREE from 'three';
import { BUNKER, PALETTE, levelCeilingY, levelFloorY } from '../config.js';
import { lerp, smoothstep } from '../math.js';
import { FLOORS, PRODUCTS } from '../../data/catalog.js';
import { getShop } from '../../state/shop.js';
import { isTerminalFocused } from '../../state/ui.js';
import { CAMERA } from '../config.js';
import { LAYOUTS } from './layout.js';
import { createBunkerMaterials, createRoomMaterials } from './materials.js';
import { createRoomShell, createSoilFace } from './rooms.js';
import { createColumn } from './column.js';
import { THEMES } from './themes.js';
import { createConveyor, createTerminal } from './conveyor.js';
import { createProductModel } from './products.js';
import { at, box, createBeacon, createConsole, createDoor, createLamp, createPipeRun } from './props.js';

const RED = new THREE.Color(PALETTE.alarm);
const Z1 = BUNKER.sectionZ - BUNKER.depth;
const SIDE_X = (BUNKER.side[0] + BUNKER.side[1]) / 2;
const ITEM_SCALE = 1.5; // articles un peu agrandis pour rester lisibles
const BELT_SPEED = 3; // vitesse de rattrapage du tapis vers l'objet sélectionné

export function createBunker({ reducedMotion }) {
  const mats = createBunkerMaterials();
  const bunker = new THREE.Group();
  const openings = [];
  const updaters = [];
  const lights = []; // { light, color, intensity }
  const beacons = [];
  const gauges = [];
  const belts = []; // par étage : { conveyor, models (Map id → modèle), offset } (null si pas de tapis)
  let terminal = null;

  LAYOUTS.forEach((layout, i) => {
    const floorY = levelFloorY(i);
    const ceilY = levelCeilingY(i);
    const floor = FLOORS[i];

    // Salles : boutique + salle latérale, chacune avec sa forme et sa couleur
    const rooms = [
      { range: BUNKER.shop, style: layout.shop, isShop: true },
      { range: BUNKER.side, style: layout.side, isShop: false },
    ];
    for (const { range, style, isShop } of rooms) {
      const rect = { x0: range[0], x1: range[1], y0: floorY, y1: ceilY, radius: style.radius };
      const roomMats = createRoomMaterials(style);
      bunker.add(createRoomShell(rect, roomMats.wall, mats.floor));
      openings.push(rect);

      // Soubassement peint + liseré cuivre sur le mur du fond
      const w = range[1] - range[0];
      const cx = (range[0] + range[1]) / 2;
      bunker.add(at(box(w, 1.3, 0.06, roomMats.panel), cx, floorY + 0.65, Z1 + 0.03));
      bunker.add(at(box(w, 0.08, 0.08, mats.copper), cx, floorY + 1.32, Z1 + 0.04));

      const light = new THREE.PointLight(style.light, isShop ? 55 : 28, isShop ? 22 : 14, 1.6);
      light.position.set(isShop ? BUNKER.belt.focusX : SIDE_X, ceilY - 1.5, -17.5);
      bunker.add(light);
      lights.push({ light, color: new THREE.Color(style.light), intensity: light.intensity });
    }

    // Lampes suspendues, tuyau au plafond, gyrophares, portes au fond
    for (const x of [-8.5, 0.5, SIDE_X]) bunker.add(at(createLamp(mats), x, ceilY, -20.5));
    const pipe = createPipeRun(BUNKER.shop[0], BUNKER.side[1], mats, 0.14);
    pipe.position.set(0, ceilY - 0.5, Z1 + 0.35);
    bunker.add(pipe);
    for (const [x, z] of [[-6.5, -21], [SIDE_X, -20]]) {
      const beacon = createBeacon(mats);
      beacon.object.position.set(x, ceilY, z);
      bunker.add(beacon.object);
      beacons.push(beacon);
    }
    // (pas de porte dans la salle des machines : les grands engrenages occupent le mur)
    const doors = layout.theme === 'machines' ? [SIDE_X + 1.9] : [-9.75, SIDE_X + 1.9];
    for (const x of doors) bunker.add(at(createDoor(mats), x, floorY, Z1 + 0.07));

    // Tapis roulant avec les articles (triés par likes) + terminal du catalogue.
    // La salle des machines n'a pas de tapis : seulement la console du relevé de soufre.
    if (floor.kind === 'shop') {
      const conveyor = createConveyor(floorY, mats);
      bunker.add(conveyor.object);
      // Chaque objet est posé sur un plateau en cuivre qui avance avec lui
      const trayGeometry = new THREE.CylinderGeometry(0.34, 0.34, 0.04, 12);
      const models = new Map();
      PRODUCTS.forEach((product) => {
        const model = createProductModel(product.id, mats);
        model.userData.x = BUNKER.belt.x0;
        const tray = new THREE.Mesh(trayGeometry, mats.copper);
        tray.position.y = -0.02;
        tray.scale.setScalar(1 / ITEM_SCALE);
        model.add(tray);
        bunker.add(model);
        models.set(product.id, model);
      });
      belts.push({ conveyor, models, floorY, offset: 0 });

      // Terminal tourné vers la caméra, avec sa lueur verte autour du modèle
      terminal = createTerminal(mats.screenGreen, mats);
      const { x, z, scale } = BUNKER.terminal;
      terminal.object.position.set(x, floorY, z);
      terminal.object.scale.setScalar(scale);
      terminal.object.rotation.y = Math.atan2(CAMERA.level.x - x, CAMERA.level.z - z);
      bunker.add(terminal.object);
    } else {
      belts.push(null);
      if (floor.kind === 'machines') {
        bunker.add(at(createConsole(mats.screenAmber, mats), BUNKER.belt.focusX, floorY, BUNKER.belt.z));
      }
    }

    const decor = THEMES[layout.theme]({ mats, floorY, ceilY });
    bunker.add(decor.object);
    if (decor.update) updaters.push(decor.update);
    if (decor.gauge) gauges.push(decor.gauge);
  });

  const column = createColumn(LAYOUTS.length, mats);
  bunker.add(column.object);
  openings.push(column.rect);

  bunker.add(createSoilFace(openings, mats));

  let alertMix = 0;

  // ----- Tapis roulants -----
  // x de l'objet k : focusX + (k - offset) × spacing. offset rejoint l'index sélectionné.
  // Près des extrémités, l'objet rétrécit (il entre / sort par la trappe).
  const { x0, x1, focusX, spacing, top, z: beltZ } = BUNKER.belt;
  // Entrée : trappe de la réserve (gauche). Sortie : bouche du carter RETOUR (droite).
  const beltPresence = (x) => smoothstep(x0 + 0.4, x0 + 0.9, x) * (1 - smoothstep(x1 - 1.0, x1 - 0.8, x));
  // Chaque objet glisse vers sa place : focusX + (rang - sélection) × spacing.
  // Les objets absents de l'ordre (filtrés) repartent dans la réserve.
  function updateBelts(dt) {
    const { order, selected } = getShop();
    const follow = reducedMotion ? 1 : 1 - Math.exp(-dt * BELT_SPEED);
    belts.forEach((belt) => {
      if (!belt) return;
      belt.offset += (selected - belt.offset) * follow;
      belt.conveyor.setTravel(-belt.offset * spacing);
      const rank = new Map(order.map((id, k) => [id, k]));
      belt.models.forEach((model, id) => {
        const k = rank.get(id);
        const targetX = k === undefined ? x0 : focusX + (k - selected) * spacing;
        model.userData.x += (targetX - model.userData.x) * follow;
        const x = model.userData.x;
        const presence = k === undefined ? 0 : beltPresence(x);
        model.visible = presence > 0.01;
        model.scale.setScalar(ITEM_SCALE * Math.max(presence, 0.01));
        model.position.set(x, belt.floorY + top, beltZ);
      });
    });
  }

  // Point d'accroche d'une étiquette HTML au-dessus de l'objet de rang k (étage i).
  // Renvoie sa présence (0 = hors du tapis) : l'étiquette s'efface avec l'objet.
  function itemAnchor(i, k, lift, out) {
    const belt = belts[i];
    const model = belt?.models.get(getShop().order[k]);
    if (!model) return 0;
    out.set(model.userData.x, belt.floorY + top + lift, beltZ);
    return beltPresence(model.userData.x);
  }

  // state : { cameraY, sulfur (0-1), alert (bool) }
  function update(dt, t, state) {
    alertMix += ((state.alert ? 1 : 0) - alertMix) * (1 - Math.exp(-dt * 3));
    const pulse = reducedMotion ? 1 : 0.5 + 0.5 * Math.sin(t * 6);

    for (const { light, color, intensity } of lights) {
      light.color.copy(color).lerp(RED, alertMix);
      light.intensity = intensity * lerp(1, 0.4 + 0.9 * pulse, alertMix);
    }
    mats.bulb.emissive.set(PALETTE.lamp).lerp(RED, alertMix);
    mats.beaconGlass.emissiveIntensity = alertMix * (0.5 + 2.5 * pulse);
    mats.beam.opacity = alertMix * 0.28;
    for (const { beams } of beacons) {
      beams.visible = alertMix > 0.01;
      if (!reducedMotion) beams.rotation.y = t * 3.2;
    }

    for (const gauge of gauges) gauge.update(state.sulfur);
    updateBelts(dt);
    terminal?.setGlow(isTerminalFocused() ? 1 : 0.18 + 0.1 * (reducedMotion ? 0 : Math.sin(t * 2.6)));
    for (const fn of updaters) fn(dt, t, reducedMotion);
    column.update(dt, state.cameraY, reducedMotion);
  }

  return { object: bunker, update, itemAnchor };
}

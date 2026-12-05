import * as THREE from 'three';
import { PALETTE, DOOR, CAMERA, BUNKER, levelCameraY, levelCeilingY, levelFloorY } from './config.js';
import { lerp, smoothstep } from './math.js';
import { createSky, SUN_DIRECTION } from './sky.js';
import { createDesert } from './desert.js';
import { createBunkerDoor } from './bunkerDoor.js';
import { createSkyline } from './skyline.js';
import { createFogBands } from './fogBands.js';
import { createSandWind } from './sandWind.js';
import { createBunker } from './bunker/index.js';
import { createSkyTitle } from './skyTitle.js';
import { getSulfur, subscribeSulfur } from '../state/sulfur.js';
import { isCatalogOpen } from '../state/ui.js';
import { SHOP_FLOOR } from '../data/catalog.js';

// [app] Options ajoutées pour l'intégration dans l'application React :
//  - reducedMotion : préférence système OU bouton « Animations » du site
//  - fixedStop     : caméra fixe sur un étage (pages internes), ex. { level: 1, view: 'wide' }
//  - skyTitle      : false quand le titre est déjà en HTML (lu par les lecteurs d'écran)
//  - scrollOnFocus : false si une section contient beaucoup d'éléments focalisables
//  - maxPixelRatio : plafond de densité de pixels (performances)
export function createScene(container, options = {}) {
  const reducedMotion = options.reducedMotion ?? window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Tampon de profondeur logarithmique : la scène va de 0,3 m à 5 km, sans lui les
  // surfaces lointaines proches l'une de l'autre scintillent (z-fighting)
  const renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, options.maxPixelRatio ?? 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.localClippingEnabled = true; // coupe du désert au plan du bunker
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  // Brouillard linéaire : les couches de ruines (1300-1800 m) s'estompent progressivement.
  // Sous terre, il est repoussé pour ne pas voiler le bunker.
  scene.fog = new THREE.Fog(PALETTE.fog, 30, 2100);

  const camera = new THREE.PerspectiveCamera(
    CAMERA.fovSurface,
    container.clientWidth / container.clientHeight,
    0.3,
    5000,
  );
  camera.rotation.set(CAMERA.pitch, 0, 0);

  // Lumières de fin de journée
  const hemi = new THREE.HemisphereLight('#f6c28b', '#6b4a2f', 0.8);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight('#ffb46b', 2.4);
  sun.target.position.set(DOOR.x, 0, DOOR.z);
  sun.position.copy(sun.target.position).addScaledVector(SUN_DIRECTION, 120);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25, near: 1, far: 300 });
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.02;
  scene.add(sun, sun.target);

  const desert = createDesert();
  const desertClip = desert.material.clippingPlanes[0];
  const fogBands = createFogBands();
  const sand = createSandWind();
  const bunker = createBunker({ reducedMotion });
  const skyTitle = createSkyTitle();
  scene.add(
    createSky(),
    desert,
    createBunkerDoor(),
    createSkyline(),
    fogBands.object,
    sand.object,
    bunker.object,
    skyTitle.object,
  );

  let sulfur = getSulfur();
  const unsubscribe = subscribeSulfur(() => {
    sulfur = getSulfur();
  });

  // Scroll → position caméra. Chaque section HTML marquée data-camera-stop
  // ("surface" ou un numéro de niveau) fixe la position quand elle remplit l'écran :
  // surface = vue large du désert ; étage = cadrage serré sur son tapis roulant.
  let stops = [];
  const target = new THREE.Vector3(0, CAMERA.startY, 0);
  // Hauteur caméra de chaque étage (pour faire apparaître ses étiquettes au bon moment)
  const stopY = {};
  function stopPosition(key, view) {
    if (key === 'surface') return new THREE.Vector3(0, CAMERA.startY, 0);
    const level = Number(key);
    const frame = view === 'wide' ? CAMERA.wide : CAMERA.level;
    const position = new THREE.Vector3(frame.x, levelFloorY(level) + frame.dy, frame.z);
    stopY[level] = position.y;
    return position;
  }

  function computeStops() {
    // [app] Page interne : caméra posée sur un étage, sans lien avec le scroll
    if (options.fixedStop) {
      stops = [{ scroll: 0, position: stopPosition(String(options.fixedStop.level), options.fixedStop.view) }];
      onScroll();
      return;
    }
    stops = [...document.querySelectorAll('[data-camera-stop]')]
      .map((el) => {
        const key = el.dataset.cameraStop;
        const rect = el.getBoundingClientRect();
        const scroll = key === 'surface' ? 0 : rect.top + window.scrollY + rect.height / 2 - window.innerHeight / 2;
        return { scroll, position: stopPosition(key, el.dataset.cameraView) };
      })
      .sort((a, b) => a.scroll - b.scroll);
    onScroll();
  }

  function onScroll() {
    if (!stops.length) return;
    const s = window.scrollY;
    if (s <= stops[0].scroll) {
      target.copy(stops[0].position);
      return;
    }
    for (let i = 0; i < stops.length - 1; i++) {
      const a = stops[i];
      const b = stops[i + 1];
      if (s <= b.scroll) {
        const t = b.scroll > a.scroll ? (s - a.scroll) / (b.scroll - a.scroll) : 1;
        target.lerpVectors(a.position, b.position, t);
        return;
      }
    }
    target.copy(stops[stops.length - 1].position);
  }

  // ----- Éléments HTML accrochés au décor -----
  // Chaque élément [data-anchor] est en position fixe. À chaque frame, on projette son point
  // d'accroche 3D à l'écran et on y cale l'élément :
  //  - "title"   : plaque sur le mur du fond (centrée)
  //  - "item"    : mini-étiquette au-dessus de l'objet data-slot du tapis (bas de l'étiquette)
  //  - "detail"  : fiche détaillée au-dessus de l'objet sélectionné
  //  - "console" : bouton sur l'écran du terminal du catalogue (centré)
  //  - "readout" : relevé de soufre au-dessus de la console de la salle des machines
  // Visible seulement quand la caméra est à l'étage (et que l'objet est sur le tapis).
  const LIFT = { item: 1.05, detail: 1.2, arrow: 0.45 };
  const ARROW_GAP = 1.05; // écart (m) entre l'objet exposé et chaque flèche
  let anchors = [];
  const point = new THREE.Vector3();

  function anchorPoint(a) {
    const floor = levelFloorY(a.level);
    switch (a.kind) {
      case 'title':
        point.set(BUNKER.title.x, levelCeilingY(a.level) + BUNKER.title.dy, BUNKER.sectionZ - BUNKER.depth + 0.1);
        return 1;
      case 'console':
        return 1; // placé à part : il couvre tout le terminal (voir placeConsole)
      case 'readout':
        point.set(BUNKER.belt.focusX, floor + BUNKER.belt.top + 1.2, BUNKER.belt.z);
        return 1;
      case 'arrow':
        // Flèches fixes, de part et d'autre de l'emplacement central du portique
        point.set(BUNKER.belt.focusX + Number(a.el.dataset.side) * ARROW_GAP, floor + BUNKER.belt.top + LIFT.arrow, BUNKER.belt.z);
        return 1;
      default:
        // data-slot est relu à chaque frame : React le change quand on sélectionne un objet
        return bunker.itemAnchor(a.level, Number(a.el.dataset.slot ?? 0), LIFT[a.kind] ?? 1.05, point);
    }
  }

  function computeLevelFade(level) {
    // Les étages sont espacés de 9 m : à mi-chemin (4,5 m), rien n'est visible
    return 1 - smoothstep(1.5, 3.5, Math.abs(camera.position.y - (stopY[level] ?? levelCameraY(level))));
  }

  function applyAnchorVisibility(el, fade) {
    el.style.opacity = fade.toFixed(3);
    el.style.pointerEvents = fade > 0.5 ? 'auto' : 'none';
  }

  function updateAnchors() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    // Échelle : sur petit écran, les étiquettes rétrécissent pour ne pas se chevaucher
    const distance = CAMERA.level.z - BUNKER.belt.z;
    const halfWidth = distance * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
    const spacingPx = (BUNKER.belt.spacing / (2 * halfWidth)) * w;
    const scale = Math.min(1, Math.max(0.6, spacingPx / 300));

    const catalogOpen = isCatalogOpen();
    for (const a of anchors) {
      if (a.kind === 'console') {
        placeConsole(a, w, h, catalogOpen);
        continue;
      }
      const presence = anchorPoint(a);
      point.project(camera);
      const sx = (point.x * 0.5 + 0.5) * w;
      const sy = (-point.y * 0.5 + 0.5) * h;
      const levelFade = computeLevelFade(a.level);
      // Catalogue ouvert : les cartes du panneau remplacent les étiquettes du tapis
      const fade = catalogOpen && a.kind !== 'title' ? 0 : levelFade * smoothstep(0.3, 0.9, presence);
      const centered = a.kind === 'title' || a.kind === 'console' || a.kind === 'arrow';
      a.el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, ${centered ? '-50%' : '-100%'}) scale(${scale.toFixed(3)})`;
      applyAnchorVisibility(a.el, fade);
    }
  }

  // Zone cliquable du terminal : rectangle écran qui englobe toute la borne
  const corner = new THREE.Vector3();
  const UP = new THREE.Vector3(0, 1, 0);
  function placeConsole(a, w, h, catalogOpen) {
    const { x, z, scale } = BUNKER.terminal;
    const floor = levelFloorY(a.level);
    const half = 0.65 * scale;
    let left = Infinity;
    let right = -Infinity;
    let top = Infinity;
    let bottom = -Infinity;
    // Le terminal est tourné vers la caméra : on tourne les coins de sa boîte de la même façon
    const angle = Math.atan2(CAMERA.level.x - x, CAMERA.level.z - z);
    for (const [dx, dy] of [[-half, 0], [half, 0], [-half, 2.7 * scale], [half, 2.7 * scale]]) {
      corner.set(dx, 0, 0.4 * scale).applyAxisAngle(UP, angle);
      corner.set(x + corner.x, floor + dy, z + corner.z).project(camera);
      const sx = (corner.x * 0.5 + 0.5) * w;
      const sy = (-corner.y * 0.5 + 0.5) * h;
      left = Math.min(left, sx);
      right = Math.max(right, sx);
      top = Math.min(top, sy);
      bottom = Math.max(bottom, sy);
    }
    const fade = catalogOpen ? 0 : computeLevelFade(a.level);
    a.el.style.transform = `translate3d(${left.toFixed(1)}px, ${top.toFixed(1)}px, 0)`;
    a.el.style.width = `${(right - left).toFixed(1)}px`;
    a.el.style.height = `${(bottom - top).toFixed(1)}px`;
    applyAnchorVisibility(a.el, fade);
  }

  // Clavier : quand le focus entre dans un étage, on fait défiler jusqu'à lui
  function onFocusIn(event) {
    if (options.scrollOnFocus === false) return; // [app]
    const section = event.target.closest?.('[data-camera-stop]');
    if (!section) return;
    const top = section.getBoundingClientRect().top + window.scrollY;
    if (Math.abs(window.scrollY - top) > 2) {
      window.scrollTo({ top, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  }

  function refreshAnchors() {
    anchors = [...document.querySelectorAll('[data-anchor]')].map((el) => ({
      el,
      kind: el.dataset.anchor,
      level: Number(el.dataset.level),
    }));
  }

  function refreshLayout() {
    refreshAnchors();
    computeStops();
  }

  // Les étiquettes voisines changent quand le tapis défile : on relit la liste
  const mutationObserver = new MutationObserver(refreshAnchors);
  mutationObserver.observe(document.body, { childList: true, subtree: true });

  function onResize() {
    const { clientWidth: w, clientHeight: h } = container;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    refreshLayout();
  }

  // La hauteur de la page change quand le contenu se charge : on recalcule les étapes
  const resizeObserver = new ResizeObserver(refreshLayout);
  resizeObserver.observe(document.body);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
  document.addEventListener('focusin', onFocusIn);
  refreshLayout();
  camera.position.copy(target);

  const catalogTarget = new THREE.Vector3();
  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.1);
    const elapsed = clock.elapsedTime;

    const follow = reducedMotion ? 1 : 1 - Math.exp(-dt * CAMERA.smoothing);
    // Catalogue ouvert : cadrage du comptoir, décalé pour voir le tapis à gauche du panneau
    if (isCatalogOpen()) {
      catalogTarget.set(CAMERA.catalog.x, levelFloorY(SHOP_FLOOR) + CAMERA.level.dy, CAMERA.catalog.z);
      camera.position.lerp(catalogTarget, follow);
    } else {
      camera.position.lerp(target, follow);
    }
    const y = camera.position.y;

    // 1 à la surface, 0 sous terre
    const surface = smoothstep(-8, 0, y);
    camera.rotation.x = CAMERA.pitch * smoothstep(-6, CAMERA.startY, y);
    // Champ de vue : grand angle en surface, plus serré dans le bunker (peu de déformation)
    const fov = lerp(CAMERA.fovBunker, CAMERA.fovSurface, surface);
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    // Le sol devant la coupe s'efface progressivement pendant la descente :
    // le plan de coupe part de derrière la caméra et recule jusqu'à la coupe du bunker
    const reveal = smoothstep(-2, 5, y);
    desertClip.constant = lerp(BUNKER.sectionZ, camera.position.z + 3, reveal);
    scene.fog.near = lerp(400, 30, surface);
    scene.fog.far = lerp(3000, 2100, surface);
    hemi.intensity = lerp(0.45, 0.8, surface);
    skyTitle.setVisibility(options.skyTitle === false ? 0 : surface); // [app]

    if (surface > 0) {
      fogBands.update(dt);
      sand.update(dt, elapsed);
    }
    bunker.update(dt, elapsed, {
      cameraY: y,
      sulfur: sulfur.value / 100,
      alert: sulfur.alert,
    });

    camera.updateMatrixWorld();
    updateAnchors();
    renderer.render(scene, camera);
    // Première image affichée : l'écran de chargement peut se dissiper (js/loader.js)
    if (!window.sceneReady) {
      window.sceneReady = true;
      window.dispatchEvent(new Event('scene:ready'));
    }
  });

  function dispose() {
    renderer.setAnimationLoop(null);
    unsubscribe();
    resizeObserver.disconnect();
    mutationObserver.disconnect();
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('focusin', onFocusIn);
    scene.traverse((object) => {
      object.geometry?.dispose();
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      materials.forEach((material) => {
        material?.map?.dispose();
        material?.dispose();
      });
    });
    renderer.dispose();
    renderer.domElement.remove();
  }

  return { dispose };
}

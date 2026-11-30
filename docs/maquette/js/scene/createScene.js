import * as THREE from 'three';
import { PALETTE, DOOR, CAMERA } from './config.js';
import { lerp, clamp } from './math.js';
import { createSky, SUN_DIRECTION } from './sky.js';
import { createDesert } from './desert.js';
import { createBunkerDoor } from './bunkerDoor.js';
import { createSkyline } from './skyline.js';
import { createFogBands } from './fogBands.js';
import { createSandWind } from './sandWind.js';

export function createScene(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  // Brouillard linéaire : les couches de ruines (1300-1800 m) s'estompent progressivement
  scene.fog = new THREE.Fog(PALETTE.fog, 30, 2100);

  const camera = new THREE.PerspectiveCamera(
    CAMERA.fov,
    container.clientWidth / container.clientHeight,
    0.1,
    5000,
  );
  camera.rotation.set(CAMERA.pitch, 0, 0);

  // Lumières de fin de journée
  scene.add(new THREE.HemisphereLight('#f6c28b', '#6b4a2f', 0.8));
  const sun = new THREE.DirectionalLight('#ffb46b', 2.4);
  sun.target.position.set(DOOR.x, 0, DOOR.z);
  sun.position.copy(sun.target.position).addScaledVector(SUN_DIRECTION, 120);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25, near: 1, far: 300 });
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.02;
  scene.add(sun, sun.target);

  const fogBands = createFogBands();
  const sand = createSandWind();
  scene.add(createSky(), createDesert(), createBunkerDoor(), createSkyline(), fogBands.object, sand.object);

  // Scroll : la caméra descend, la perspective crée le parallaxe
  // (le premier plan bouge plus vite que les ruines lointaines)
  let targetY = CAMERA.startY;
  function onScroll() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
    targetY = lerp(CAMERA.startY, CAMERA.endY, progress);
  }
  onScroll();
  camera.position.set(0, targetY, 0);

  function onResize() {
    const { clientWidth: w, clientHeight: h } = container;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);

  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.1);
    const elapsed = clock.elapsedTime;

    camera.position.y += (targetY - camera.position.y) * (1 - Math.exp(-dt * CAMERA.smoothing));
    fogBands.update(dt);
    sand.update(dt, elapsed);

    renderer.render(scene, camera);
  });

  function dispose() {
    renderer.setAnimationLoop(null);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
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

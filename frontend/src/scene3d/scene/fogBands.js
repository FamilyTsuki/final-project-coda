import * as THREE from 'three';
import { PALETTE } from './config.js';
import { mulberry32 } from './math.js';

// Nappes de brume intercalées entre les couches de ruines
const BANDS = [
  { z: -180, y: 6, height: 30, opacity: 0.35, speed: 0.005 },
  { z: -400, y: 15, height: 70, opacity: 0.45, speed: 0.004 },
  { z: -750, y: 35, height: 140, opacity: 0.55, speed: 0.003 },
  { z: -1150, y: 60, height: 220, opacity: 0.6, speed: 0.0025 },
  { z: -1420, y: 80, height: 300, opacity: 0.65, speed: 0.002 },
  { z: -1680, y: 100, height: 380, opacity: 0.7, speed: 0.0015 },
];

function createHazeTexture(rng) {
  const W = 512;
  const H = 128;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Voile de fond continu
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(0, 0, W, H);

  // Nuages plus denses, dupliqués à ±W pour que la texture boucle sans couture
  for (let i = 0; i < 60; i++) {
    const x = rng() * W;
    const y = H * (0.35 + rng() * 0.4);
    const r = 20 + rng() * 60;
    const alpha = 0.08 + rng() * 0.12;
    for (const offset of [-W, 0, W]) {
      const g = ctx.createRadialGradient(x + offset, y, 0, x + offset, y, r);
      g.addColorStop(0, `rgba(255,255,255,${alpha})`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x + offset - r, y - r, r * 2, r * 2);
    }
  }

  // Fondu en haut et en bas
  ctx.globalCompositeOperation = 'destination-in';
  const mask = ctx.createLinearGradient(0, 0, 0, H);
  mask.addColorStop(0, 'rgba(0,0,0,0)');
  mask.addColorStop(0.45, 'rgba(0,0,0,1)');
  mask.addColorStop(0.75, 'rgba(0,0,0,1)');
  mask.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, W, H);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.repeat.x = 2;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createFogBands() {
  const rng = mulberry32(99);
  const group = new THREE.Group();
  const bands = BANDS.map((band) => {
    const material = new THREE.MeshBasicMaterial({
      color: PALETTE.fog,
      map: createHazeTexture(rng),
      transparent: true,
      opacity: band.opacity,
      depthWrite: false,
      fog: false,
    });
    const width = -band.z * 2.4; // couvre tout le champ de vision à cette distance
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, band.height), material);
    mesh.position.set(0, band.y, band.z);
    group.add(mesh);
    return { material, speed: band.speed };
  });

  function update(dt) {
    for (const band of bands) band.material.map.offset.x += band.speed * dt;
  }

  return { object: group, update };
}

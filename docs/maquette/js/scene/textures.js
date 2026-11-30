import * as THREE from 'three';
import { mulberry32 } from './math.js';

// Toutes les textures sont dessinées en canvas : aucun fichier image à charger
function canvasTexture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

// Répète une texture partagée selon la taille réelle de la surface
export function scaleUV(geometry, sx, sy) {
  const uv = geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * sx, uv.getY(i) * sy);
  return geometry;
}

export function dotTexture() {
  return canvasTexture(32, 32, (ctx, w) => {
    const g = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, w);
  });
}

// Strates de la coupe : de la terre brune (haut) à la roche grise (bas), sur 100 m.
// v = profondeur (pas de répétition verticale), u répété horizontalement.
// Frontières ondulées avec une période entière : la texture boucle sans couture.
export function strataTexture() {
  const texture = canvasTexture(256, 512, (ctx, w, h) => {
    const rng = mulberry32(21);
    const bands = [
      ['#5a3f27', 0],
      ['#4a3220', 0.03],
      ['#563a24', 0.07],
      ['#3e2a1b', 0.12],
      ['#4b3524', 0.18],
      ['#352519', 0.25],
      ['#40301f', 0.32],
      ['#2e2219', 0.4],
      ['#3a2e24', 0.47],
      ['#2b2420', 0.53],
      ['#34302c', 0.58], // début de la roche
      ['#2a2725', 0.66],
      ['#302d2b', 0.76],
      ['#242120', 0.86],
    ];
    for (const [color, start] of bands) {
      const k = 1 + Math.floor(rng() * 3);
      const phase = rng() * Math.PI * 2;
      const amp = 2 + rng() * 5;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 8) {
        ctx.lineTo(x, start * h + Math.sin((x / w) * Math.PI * 2 * k + phase) * amp);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
    }
    // Quelques graviers anguleux, discrets
    for (let i = 0; i < 160; i++) {
      const r = 1 + rng() * 2.5;
      const cx = rng() * w;
      const cy = rng() * h;
      ctx.fillStyle = `rgba(${rng() < 0.5 ? '20,14,10' : '120,100,80'},0.35)`;
      ctx.beginPath();
      for (let a = 0; a < 5; a++) {
        const ang = (a / 5) * Math.PI * 2 + rng() * 0.6;
        ctx.lineTo(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r * 0.7);
      }
      ctx.closePath();
      ctx.fill();
    }
  });
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}

function rivet(ctx, x, y) {
  ctx.fillStyle = '#8a6a48';
  ctx.beginPath();
  ctx.arc(x, y, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,230,190,0.5)';
  ctx.beginPath();
  ctx.arc(x - 0.8, y - 0.8, 1, 0, Math.PI * 2);
  ctx.fill();
}

// Plaques de métal rivetées (murs). 1 tuile = 4 m
export function panelTexture() {
  return canvasTexture(256, 256, (ctx, s) => {
    const rng = mulberry32(5);
    ctx.fillStyle = '#4b3a2b';
    ctx.fillRect(0, 0, s, s);
    for (const [px, py] of [[0, 0], [128, 0], [0, 128], [128, 128]]) {
      ctx.fillStyle = `rgba(0,0,0,${0.05 + rng() * 0.15})`;
      ctx.fillRect(px, py, 128, 128);
    }
    ctx.fillStyle = '#21180f';
    for (const p of [0, 127]) {
      ctx.fillRect(0, p, s, 3);
      ctx.fillRect(p, 0, 3, s);
    }
    for (let i = 8; i < s; i += 16) {
      for (const line of [8, 120, 136, 248]) {
        rivet(ctx, i, line);
        rivet(ctx, line, i);
      }
    }
    for (let i = 0; i < 14; i++) {
      const x = rng() * s;
      const y = rng() * s;
      const g = ctx.createLinearGradient(x, y, x, y + 100);
      g.addColorStop(0, 'rgba(140,70,30,0.35)');
      g.addColorStop(1, 'rgba(140,70,30,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x, y, 2 + rng() * 4, 100);
    }
  });
}

// Tôle striée (sols). 1 tuile = 2 m
export function grateTexture() {
  return canvasTexture(128, 128, (ctx, s) => {
    ctx.fillStyle = '#2b231c';
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#463a2e';
    for (let y = 4; y < s; y += 12) {
      for (let x = (y / 12) % 2 ? 4 : 10; x < s; x += 12) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(((y / 12) % 2 ? 1 : -1) * 0.7);
        ctx.fillRect(-4, -1, 8, 2);
        ctx.restore();
      }
    }
    ctx.fillStyle = '#17120d';
    ctx.fillRect(0, 0, s, 2);
    ctx.fillRect(0, 0, 2, s);
  });
}

// Plaque en cuivre gravée (enseignes du décor)
export function plaqueTexture(text, aspect) {
  const width = 1024;
  const height = Math.round(width / aspect);
  return canvasTexture(width, height, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#6e3a18');
    g.addColorStop(0.4, '#c98a4e');
    g.addColorStop(0.6, '#a9672f');
    g.addColorStop(1, '#5c2f12');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,235,210,0.06)';
    for (let x = 0; x < w; x += 3) ctx.fillRect(x, 0, 1, h);
    ctx.strokeStyle = '#3a1d0a';
    ctx.lineWidth = h * 0.06;
    ctx.strokeRect(h * 0.08, h * 0.08, w - h * 0.16, h - h * 0.16);
    const r = h * 0.05;
    for (const [x, y] of [[h * 0.2, h * 0.5], [w - h * 0.2, h * 0.5]]) {
      ctx.fillStyle = '#e6c27a';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#2a1607';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `bold ${Math.round(h * 0.42)}px "Courier New", monospace`;
    ctx.fillText(text, w / 2, h / 2, w - h * 0.7);
  });
}

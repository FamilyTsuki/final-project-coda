import * as THREE from 'three';
import { PALETTE } from './config.js';

// Soleil bas, à gauche (côté ciel vide) : les ruines à droite sont en contre-jour
export const SUN_DIRECTION = new THREE.Vector3(-0.55, 0.09, -1).normalize();

export function createSky() {
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color(PALETTE.skyTop) },
      horizonColor: { value: new THREE.Color(PALETTE.skyHorizon) },
      sunColor: { value: new THREE.Color(PALETTE.sun) },
      sunDirection: { value: SUN_DIRECTION },
    },
    vertexShader: /* glsl */ `
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec3 vDirection;
      void main() {
        vDirection = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        #include <logdepthbuf_vertex>
      }
    `,
    fragmentShader: /* glsl */ `
      #include <logdepthbuf_pars_fragment>
      uniform vec3 topColor;
      uniform vec3 horizonColor;
      uniform vec3 sunColor;
      uniform vec3 sunDirection;
      varying vec3 vDirection;

      void main() {
        #include <logdepthbuf_fragment>
        vec3 dir = normalize(vDirection);
        float h = dir.y;
        vec3 color = mix(horizonColor, topColor, smoothstep(0.0, 0.5, h));

        float s = max(dot(dir, sunDirection), 0.0);
        color += sunColor * pow(s, 12.0) * 0.45;          // halo
        color += sunColor * pow(s, 400.0) * 0.8;          // couronne
        color += sunColor * smoothstep(0.9988, 0.9993, s) * 3.0; // disque

        gl_FragColor = vec4(color, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  const sky = new THREE.Mesh(new THREE.SphereGeometry(4000, 32, 16), material);
  sky.renderOrder = -1;
  return sky;
}

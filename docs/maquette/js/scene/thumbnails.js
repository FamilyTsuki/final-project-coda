import * as THREE from 'three';
import { createBunkerMaterials } from './bunker/materials.js';
import { createProductModel } from './bunker/products.js';

// Photographie chaque modèle 3D d'article sur fond transparent (vignettes du catalogue).
// onThumb(id, dataURL) est appelé au fil de l'eau, une vignette par frame.
export function renderThumbnails(products, onThumb, size = 320) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(size, size);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight('#ffffff', '#5a4a3a', 1.6));
  const key = new THREE.DirectionalLight('#ffe6c4', 2.4);
  key.position.set(2, 3, 4);
  scene.add(key);
  const camera = new THREE.PerspectiveCamera(28, 1, 0.01, 50);
  const mats = createBunkerMaterials();
  const box = new THREE.Box3();
  const center = new THREE.Vector3();
  const dims = new THREE.Vector3();

  const queue = [...products];
  function next() {
    const product = queue.shift();
    if (!product) {
      renderer.dispose();
      Object.values(mats).forEach((m) => {
        m.map?.dispose();
        m.dispose();
      });
      return;
    }
    const model = createProductModel(product.id, mats);
    model.rotation.y = -0.5;
    scene.add(model);
    box.setFromObject(model).getCenter(center);
    box.getSize(dims);
    const radius = Math.max(dims.x, dims.y, dims.z);
    camera.position.set(center.x, center.y + radius * 0.6, center.z + radius * 2.6);
    camera.lookAt(center);
    renderer.render(scene, camera);
    onThumb(product.id, renderer.domElement.toDataURL('image/png'));
    scene.remove(model);
    requestAnimationFrame(next);
  }
  requestAnimationFrame(next);
}

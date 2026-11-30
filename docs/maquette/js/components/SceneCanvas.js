import { useEffect, useRef } from 'react';
import { html } from '../lib/html.js';
import { createScene } from '../scene/createScene.js';

export default function SceneCanvas() {
  const containerRef = useRef(null);

  useEffect(() => {
    const scene = createScene(containerRef.current);
    return () => scene.dispose();
  }, []);

  return html`<div className="scene" ref=${containerRef} aria-hidden="true"></div>`;
}

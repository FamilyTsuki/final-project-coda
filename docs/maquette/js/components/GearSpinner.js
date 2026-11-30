import { html } from '../lib/html.js';

// Contour d'engrenage SVG (10 dents), calculé une fois
const GEAR_PATH = (() => {
  const teeth = 10;
  const points = [];
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const step = (Math.PI * 2) / teeth;
    for (const [r, da] of [[34, 0], [46, step * 0.15], [46, step * 0.45], [34, step * 0.6]]) {
      points.push(`${(Math.cos(a + da) * r).toFixed(1)},${(Math.sin(a + da) * r).toFixed(1)}`);
    }
  }
  return `M${points.join('L')}Z M12,0 A12,12 0 1,0 -12,0 A12,12 0 1,0 12,0 Z`;
})();

// Indicateur de chargement : rouages qui tournent
export default function GearSpinner({ label }) {
  return html`
    <span className="gear-spinner" role="status" aria-label=${label}>
      <svg className="gear-spinner__big" viewBox="-50 -50 100 100" aria-hidden="true" focusable="false">
        <path d=${GEAR_PATH} fillRule="evenodd" />
      </svg>
      <svg className="gear-spinner__small" viewBox="-50 -50 100 100" aria-hidden="true" focusable="false">
        <path d=${GEAR_PATH} fillRule="evenodd" />
      </svg>
    </span>
  `;
}

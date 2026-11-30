import { useId } from 'react';
import { html } from '../lib/html.js';

// Flèche en laiton : hausse ou baisse du prix
export default function PriceTrend({ change, verbose = false }) {
  const gradientId = useId();
  if (!change) {
    return html`<span className="trend trend--stable" role="img" aria-label="Prix stable">${verbose ? '— stable 0 %' : '='}</span>`;
  }
  const up = change > 0;
  const label = `Prix en ${up ? 'hausse' : 'baisse'} de ${Math.abs(change)} %`;
  return html`
    <span className=${`trend trend--${up ? 'up' : 'down'}`} role="img" aria-label=${label}>
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id=${gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f6d98b" />
            <stop offset="0.5" stopColor="#c9a03a" />
            <stop offset="1" stopColor="#7a5a1c" />
          </linearGradient>
        </defs>
        <path
          d="M12 2 L21 12 H15.5 V22 H8.5 V12 H3 Z"
          fill=${`url(#${gradientId})`}
          stroke="#3a2a0c"
          strokeWidth="1"
          transform=${up ? undefined : 'rotate(180 12 12)'}
        />
      </svg>
      <span aria-hidden="true">${verbose ? (up ? 'hausse ' : 'baisse ') : ''}${up ? '+' : '−'}${Math.abs(change)} %</span>
    </span>
  `;
}

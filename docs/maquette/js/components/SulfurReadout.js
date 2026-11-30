import { html } from '../lib/html.js';
import { useSulfurAlert, useSulfurValue } from '../hooks/useSulfur.js';
import { SULFUR_THRESHOLD } from '../state/sulfur.js';

// Relevé du taux de soufre, projeté comme une étiquette (salle des machines)
export default function SulfurReadout() {
  const value = useSulfurValue();
  const alert = useSulfurAlert();

  return html`
    <article className="tag tag--gauge" aria-labelledby="sulfur-title">
      <h3 id="sulfur-title" className="tag__name">Soufre dans l'air</h3>
      <meter
        className="tag__meter"
        min="0"
        max="100"
        low="50"
        high=${SULFUR_THRESHOLD}
        optimum="20"
        value=${value}
        aria-label=${`Taux de soufre : ${value} %, seuil critique ${SULFUR_THRESHOLD} %`}
      >
        ${value} %
      </meter>
      <p className="tag__price">
        <strong>${value} %</strong>
        <span>${alert ? 'ALERTE' : 'sous contrôle'}</span>
      </p>
    </article>
  `;
}

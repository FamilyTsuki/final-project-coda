import { html } from '../lib/html.js';

// Bordure rouge pulsée + annonce pour les lecteurs d'écran
export default function AlertFrame({ active }) {
  return html`
    <div className="alert-frame" aria-hidden="true"></div>
    <p className="sr-only" role="status">
      ${active ? 'Alerte rouge : le taux de soufre a dépassé le seuil critique.' : ''}
    </p>
  `;
}

import { html } from '../lib/html.js';
import SceneCanvas from './SceneCanvas.js';

export default function App() {
  return html`
    <${SceneCanvas} />
    <main className="page">
      <section className="page__section" aria-label="Accueil"></section>
      <section className="page__section"></section>
      <section className="page__section"></section>
    </main>
  `;
}

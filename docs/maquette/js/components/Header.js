import { html } from '../lib/html.js';

export default function Header({ cartCount, onOpenCatalog }) {
  const cartLabel = `Panier : ${cartCount} article${cartCount > 1 ? 's' : ''}`;
  return html`
    <header className="site-header">
      <div className="site-header__inner">
        <a className="brand" href="#surface" aria-label="Le Comptoir des Cendres, remonter à la surface">
          Le Comptoir des Cendres
        </a>
        <button type="button" className="header-catalog" onClick=${onOpenCatalog} aria-label="Ouvrir le terminal du catalogue">
          Catalogue
        </button>
        <p className="cart" aria-live="polite">${cartLabel}</p>
      </div>
    </header>
  `;
}

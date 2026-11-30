import { html } from '../lib/html.js';

export default function Header({ floors, cartCount, onOpenCatalog }) {
  const cartLabel = `Panier : ${cartCount} article${cartCount > 1 ? 's' : ''}`;
  return html`
    <header className="site-header">
      <div className="site-header__inner">
        <a className="brand" href="#surface" aria-label="Le Comptoir des Cendres, remonter à la surface">
          Le Comptoir des Cendres
        </a>
        <nav className="nav" aria-label="Niveaux du bunker">
          <ul>
            ${floors.map(
              (floor, i) => html`
                <li key=${floor.id}>
                  <a href=${`#${floor.id}`} aria-label=${`Niveau ${i + 1} : ${floor.title}`}>${floor.short}</a>
                </li>
              `,
            )}
          </ul>
        </nav>
        <button type="button" className="header-catalog" onClick=${onOpenCatalog} aria-label="Ouvrir le terminal du catalogue">
          Catalogue
        </button>
        <p className="cart" aria-live="polite">${cartLabel}</p>
      </div>
    </header>
  `;
}

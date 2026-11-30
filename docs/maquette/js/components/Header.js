import { useEffect, useRef, useState } from 'react';
import { html } from '../lib/html.js';
import { FLOORS } from '../data/catalog.js';

// Écrou denté (12 dents) calculé une fois
const NUT_PATH = (() => {
  const teeth = 12;
  const pts = [];
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const step = (Math.PI * 2) / teeth;
    for (const [r, da] of [[38, 0], [48, step * 0.18], [48, step * 0.42], [38, step * 0.6]]) {
      pts.push(`${(Math.cos(a + da) * r).toFixed(1)},${(Math.sin(a + da) * r).toFixed(1)}`);
    }
  }
  // Trou rond au centre
  return `M${pts.join('L')}Z M14,0 A14,14 0 1,0 -14,0 A14,14 0 1,0 14,0 Z`;
})();

const SCROLL_TURN = 0.25; // degrés de rotation par pixel de scroll
// L'engrenage (160 px, rayon primitif ≈ 69 px) entraîne la crémaillère du menu (320 px de course) :
// rotation = course / rayon, pour que les dents roulent sans glisser
const MENU_WIDTH = 320;
const PITCH_RADIUS = 68.8;
const MENU_TURN = (MENU_WIDTH / PITCH_RADIUS) * (180 / Math.PI);

// En-tête : un grand engrenage dans le coin en haut à droite. Il roule quand on fait défiler la page ;
// au clic il entraîne la crémaillère du menu, qui glisse depuis la droite.
// Le nom du site est dans le décor 3D (banderole du dirigeable).
export default function Header({ cartCount, onOpenCatalog }) {
  const [open, setOpen] = useState(false);
  const nutRef = useRef(null);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);

  // Rotation liée au scroll (écriture directe du style : pas de rendu React à chaque pixel)
  useEffect(() => {
    const onScroll = () => {
      nutRef.current?.style.setProperty('--scroll-turn', `${window.scrollY * SCROLL_TURN}deg`);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Menu ouvert : focus sur le premier lien, Échap ferme et rend le focus à l'écrou
  useEffect(() => {
    if (!open) return undefined;
    menuRef.current?.querySelector('a, button')?.focus();
    const onKey = (event) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  function toggle() {
    setOpen((value) => !value);
  }

  function close() {
    setOpen(false);
    buttonRef.current?.focus();
  }

  function go(id) {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    close();
  }

  const cartLabel = `${cartCount} article${cartCount > 1 ? 's' : ''}`;
  const links = [
    { id: 'surface', label: 'Surface' },
    ...FLOORS.map((floor) => ({ id: floor.id, label: floor.title })),
  ];

  return html`
    <header className="hud">
      <button
        ref=${buttonRef}
        type="button"
        className=${`nut${open ? ' is-open' : ''}`}
        onClick=${toggle}
        aria-expanded=${open}
        aria-controls="menu-principal"
        aria-label=${open ? 'Fermer le menu' : `Ouvrir le menu (panier : ${cartLabel})`}
      >
        <span className="nut__spin" style=${{ '--menu-turn': `${open ? MENU_TURN : 0}deg` }}>
          <svg ref=${nutRef} className="nut__gear" viewBox="-50 -50 100 100" aria-hidden="true" focusable="false">
            <path d=${NUT_PATH} fillRule="evenodd" />
          </svg>
        </span>
        ${cartCount > 0 ? html`<span className="nut__badge" aria-hidden="true">${cartCount}</span>` : null}
      </button>

      <nav
        id="menu-principal"
        ref=${menuRef}
        className=${`menu${open ? ' is-open' : ''}`}
        aria-label="Menu principal"
        inert=${open ? undefined : ''}
      >
        <div className="menu__rack" aria-hidden="true"></div>
        <div className="menu__inner">
          <p className="menu__title">Menu</p>
          <button
            type="button"
            className="menu__catalog"
            onClick=${() => {
              close();
              onOpenCatalog();
            }}
            aria-label="Ouvrir le catalogue"
          >
            Catalogue
          </button>
          <p className="menu__cart" aria-live="polite">Panier : <strong>${cartLabel}</strong></p>
          <ul className="menu__links">
            ${links.map(
              (link) => html`
                <li key=${link.id}>
                  <a
                    href=${`#${link.id}`}
                    onClick=${(event) => {
                      event.preventDefault();
                      go(link.id);
                    }}
                    aria-label=${`Aller à : ${link.label}`}
                  >
                    ${link.label}
                  </a>
                </li>
              `,
            )}
          </ul>
        </div>
      </nav>
    </header>
  `;
}

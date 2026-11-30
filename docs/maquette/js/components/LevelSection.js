import { html } from '../lib/html.js';
import { PRODUCTS } from '../data/catalog.js';
import { usePrices, useShop } from '../hooks/useShop.js';
import { selectItem } from '../state/shop.js';
import { setTerminalFocus } from '../state/ui.js';
import { levelFloorY } from '../scene/config.js';
import ProductDetail from './ProductDetail.js';
import SulfurReadout from './SulfurReadout.js';

const BY_ID = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));

// Tapis roulant de la boutique : fiche de l'objet exposé + grosses flèches fixes de part et d'autre
function Belt({ index, onAdd }) {
  const { order, selected } = useShop();
  const prices = usePrices();
  const current = BY_ID[order[selected]];
  const arrows = [
    { side: -1, label: "Objet précédent sur le tapis", symbol: '◀', disabled: selected === 0 },
    { side: 1, label: 'Objet suivant sur le tapis', symbol: '▶', disabled: selected === order.length - 1 },
  ];

  return html`
    <div data-anchor="detail" data-level=${index} data-slot=${selected}>
      <${ProductDetail} product=${current} price=${prices[current.id]} onAdd=${onAdd} />
    </div>
    ${arrows.map(
      ({ side, label, symbol, disabled }) => html`
        <div key=${side} data-anchor="arrow" data-level=${index} data-side=${side}>
          <button
            type="button"
            className="belt-arrow"
            onClick=${() => selectItem(selected + side)}
            disabled=${disabled}
            aria-label=${label}
          >
            ${symbol}
          </button>
        </div>
      `,
    )}
  `;
}

// Un étage du bunker. La section (un écran, scroll par crans) sert d'étape :
// data-camera-stop = la caméra cadre cet étage quand la section remplit l'écran
// (serré sur le tapis pour la boutique, large pour les étages de décor).
// Les éléments [data-anchor] sont placés par la scène 3D (voir createScene.js).
export default function LevelSection({ floor, index, onAdd, onOpenCatalog }) {
  const headingId = `${floor.id}-titre`;
  const depth = Math.round(-levelFloorY(index));
  const isShop = floor.kind === 'shop';

  return html`
    <section
      id=${floor.id}
      className="level"
      data-camera-stop=${index}
      data-camera-view=${isShop ? 'zoom' : 'wide'}
      aria-labelledby=${headingId}
    >
      <header className="plate" data-anchor="title" data-level=${index}>
        <h2 id=${headingId} className="plate__title">${floor.title}</h2>
        <p className="plate__depth">Niveau −${index + 1} · ${depth} m</p>
      </header>

      ${isShop
        ? html`
            <${Belt} index=${index} onAdd=${onAdd} />
            <div data-anchor="console" data-level=${index}>
              <button
                type="button"
                className="console-btn"
                onClick=${onOpenCatalog}
                onMouseEnter=${() => setTerminalFocus(true)}
                onMouseLeave=${() => setTerminalFocus(false)}
                onFocus=${() => setTerminalFocus(true)}
                onBlur=${() => setTerminalFocus(false)}
                aria-label="Ouvrir le catalogue complet"
              ></button>
            </div>
          `
        : null}
      ${floor.kind === 'machines'
        ? html`
            <div data-anchor="readout" data-level=${index}>
              <${SulfurReadout} />
            </div>
          `
        : null}
    </section>
  `;
}

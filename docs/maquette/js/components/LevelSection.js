import { html } from '../lib/html.js';
import { CURRENCY, PRODUCTS } from '../data/catalog.js';
import { usePrices, useShop } from '../hooks/useShop.js';
import { selectItem } from '../state/shop.js';
import { setTerminalFocus } from '../state/ui.js';
import { levelFloorY } from '../scene/config.js';
import ProductDetail from './ProductDetail.js';
import SulfurReadout from './SulfurReadout.js';

const NEIGHBORS = 2; // mini-étiquettes de part et d'autre de l'objet sélectionné
const BY_ID = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));

// Tapis roulant de la boutique : fiche de l'objet central + mini-étiquettes des voisins
function Belt({ index, onAdd }) {
  const { order, selected } = useShop();
  const prices = usePrices();
  const products = order.map((id) => BY_ID[id]);
  const current = products[selected];

  return html`
    <ul className="tags" aria-label="Autres objets sur le tapis">
      ${products.map((product, k) =>
        k === selected || Math.abs(k - selected) > NEIGHBORS
          ? null
          : html`
              <li key=${product.id} data-anchor="item" data-level=${index} data-slot=${k}>
                <button
                  type="button"
                  className="mini"
                  onClick=${() => selectItem(k)}
                  aria-label=${`Amener ${product.name} au centre du tapis, ${prices[product.id].price} ${CURRENCY}`}
                >
                  <span className="mini__name">${product.name}</span>
                  <span className="mini__price">${prices[product.id].price} ${CURRENCY}</span>
                </button>
              </li>
            `,
      )}
    </ul>
    <div data-anchor="detail" data-level=${index} data-slot=${selected}>
      <${ProductDetail}
        product=${current}
        price=${prices[current.id]}
        position=${selected}
        count=${products.length}
        onAdd=${onAdd}
        onMove=${(step) => selectItem(selected + step)}
      />
    </div>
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

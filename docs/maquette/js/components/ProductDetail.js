import { useEffect, useState } from 'react';
import { html } from '../lib/html.js';
import { CURRENCY, categoryLabel } from '../data/catalog.js';
import GearSpinner from './GearSpinner.js';
import PriceTrend from './PriceTrend.js';
import LikeButton from './LikeButton.js';

// Simule le chargement de la fiche (rouages) à chaque changement d'objet
function useFakeLoading(key) {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    setLoaded(false);
    const id = setTimeout(() => setLoaded(true), 400 + Math.random() * 600);
    return () => clearTimeout(id);
  }, [key]);
  return loaded;
}

// Fiche holographique de l'objet arrêté au centre du tapis
export default function ProductDetail({ product, price, position, count, onAdd, onMove }) {
  const loaded = useFakeLoading(product.id);
  const nameId = `${product.id}-nom`;

  return html`
    <article className="detail" aria-labelledby=${nameId} aria-live="polite">
      <p className="detail__rank">${categoryLabel(product.category)} · ${position + 1} / ${count}</p>
      <h3 id=${nameId} className="detail__name">${product.name}</h3>
      <p className="detail__desc">${product.description}</p>
      ${loaded
        ? html`
            <p className="detail__price">
              <data value=${price.price}>${price.price} ${CURRENCY}</data>
              <${PriceTrend} change=${price.change} />
            </p>
          `
        : html`<${GearSpinner} label=${`Chargement du prix : ${product.name}`} />`}
      <div className="detail__actions">
        <button
          type="button"
          className="detail__nav"
          onClick=${() => onMove(-1)}
          disabled=${position === 0}
          aria-label="Faire défiler le tapis vers l'objet précédent"
        >
          ◀
        </button>
        <${LikeButton} product=${product} className="detail__like" />
        <button
          type="button"
          id=${`${product.id}-ajout`}
          className="detail__add"
          onClick=${() => onAdd(product)}
          aria-label=${`Ajouter ${product.name} au panier, ${price.price} ${CURRENCY}`}
        >
          + Panier
        </button>
        <button
          type="button"
          className="detail__nav"
          onClick=${() => onMove(1)}
          disabled=${position === count - 1}
          aria-label="Faire défiler le tapis vers l'objet suivant"
        >
          ▶
        </button>
      </div>
    </article>
  `;
}

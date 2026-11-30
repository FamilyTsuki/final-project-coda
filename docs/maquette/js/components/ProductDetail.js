import { useEffect, useState } from 'react';
import { html } from '../lib/html.js';
import { CURRENCY } from '../data/catalog.js';
import GearSpinner from './GearSpinner.js';
import PriceTrend from './PriceTrend.js';
import LikeButton from './LikeButton.js';

// Simule le chargement du prix (rouages) à chaque changement d'objet
function useFakeLoading(key) {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    setLoaded(false);
    const id = setTimeout(() => setLoaded(true), 400 + Math.random() * 600);
    return () => clearTimeout(id);
  }, [key]);
  return loaded;
}

// Fiche holographique de l'objet exposé : l'essentiel seulement (nom, prix, like, panier).
// La description reste lue par les lecteurs d'écran.
export default function ProductDetail({ product, price, onAdd }) {
  const loaded = useFakeLoading(product.id);
  const nameId = `${product.id}-nom`;
  const descId = `${product.id}-desc`;

  return html`
    <article className="detail" aria-labelledby=${nameId} aria-describedby=${descId} aria-live="polite">
      <h3 id=${nameId} className="detail__name">${product.name}</h3>
      <p id=${descId} className="sr-only">${product.description}</p>
      ${loaded
        ? html`
            <p className="detail__price">
              <data value=${price.price}>${price.price} ${CURRENCY}</data>
              <${PriceTrend} change=${price.change} />
            </p>
          `
        : html`<${GearSpinner} label=${`Chargement du prix : ${product.name}`} />`}
      <div className="detail__actions">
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
      </div>
    </article>
  `;
}

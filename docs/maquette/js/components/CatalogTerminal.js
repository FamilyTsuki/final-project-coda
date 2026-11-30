import { useEffect, useMemo, useRef, useState } from 'react';
import { html } from '../lib/html.js';
import { CATEGORIES, CURRENCY, PRODUCTS } from '../data/catalog.js';
import { useLiked, usePrices, useThumbnails } from '../hooks/useShop.js';
import { selectProduct, setOrder } from '../state/shop.js';
import { requestThumbnails } from '../state/thumbnails.js';
import GearSpinner from './GearSpinner.js';
import PriceTrend from './PriceTrend.js';
import LikeButton from './LikeButton.js';

const SORTS = {
  likes: { label: 'Les plus aimés', compare: (a, b, ctx) => ctx.likes(b) - ctx.likes(a) },
  'price-asc': { label: 'Prix croissant', compare: (a, b, ctx) => ctx.price(a) - ctx.price(b) },
  'price-desc': { label: 'Prix décroissant', compare: (a, b, ctx) => ctx.price(b) - ctx.price(a) },
  name: { label: 'Nom (A → Z)', compare: (a, b) => a.name.localeCompare(b.name, 'fr') },
};

const CartIcon = () => html`
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M3 4h2.5l2.2 10.5h10.6L20.5 7H7" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
    <circle cx="9.5" cy="19" r="1.6" />
    <circle cx="17" cy="19" r="1.6" />
  </svg>
`;

const COLUMNS = 3; // une rangée de cartes = les 3 objets exposés sous le portique du tapis
// Objet à placer au centre du portique pour exposer la rangée de la carte n° index
const rowCenter = (index, count) => Math.min(count - 1, Math.floor(index / COLUMNS) * COLUMNS + 1);

// Carte produit : cadre en cuivre brossé, image, description, prix + flèche en laiton, like, panier
function ProductCard({ product, price, thumb, onAdd, onFocusCard }) {
  const nameId = `carte-${product.id}`;
  return html`
    <article
      className="card copper-frame"
      aria-labelledby=${nameId}
      data-product=${product.id}
      onFocus=${onFocusCard}
    >
      ${product.note ? html`<p className="postit">${product.note}</p>` : null}
      <div className="card__inner">
        <h3 id=${nameId} className="card__name">${product.name}</h3>
        <div className="card__media">
          ${thumb
            ? html`<img src=${thumb} alt=${`Aperçu : ${product.name}`} width="320" height="320" />`
            : html`<${GearSpinner} label=${`Chargement de l'image : ${product.name}`} />`}
        </div>
        <p className="card__desc">${product.description}</p>
        <p className="card__price">
          <data value=${price.price}>${price.price} ${CURRENCY}</data>
          <${PriceTrend} change=${price.change} verbose />
        </p>
        <div className="card__actions">
          <${LikeButton} product=${product} className="card__like" />
          <button
            type="button"
            className="card__add"
            onClick=${() => onAdd(product)}
            aria-label=${`Ajouter ${product.name} au panier, ${price.price} ${CURRENCY}`}
          >
            <${CartIcon} /> Ajouter
          </button>
        </div>
      </div>
    </article>
  `;
}

// Catalogue complet en panneau latéral : le tapis roulant reste visible à gauche.
// En faisant défiler les cartes, le tapis expose sous son portique les 3 objets de la rangée centrale.
// <dialog> natif : piège le focus, se ferme avec Échap, rend le focus à l'ouverture.
export default function CatalogTerminal({ open, onClose, onAdd }) {
  const dialogRef = useRef(null);
  const listRef = useRef(null);
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('likes');
  const prices = usePrices();
  const liked = useLiked();
  const thumbs = useThumbnails();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (open) requestThumbnails();
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // Prix figés à l'ouverture / au changement de tri : les cartes ne sautent pas pendant la lecture
  const frozenPrices = useMemo(() => prices, [open, sort]); // eslint-disable-line react-hooks/exhaustive-deps
  const visible = useMemo(() => {
    const ctx = {
      likes: (p) => p.likes + (liked.has(p.id) ? 1 : 0),
      price: (p) => frozenPrices[p.id].price,
    };
    return PRODUCTS.filter((p) => category === 'all' || p.category === category).sort((a, b) => SORTS[sort].compare(a, b, ctx));
  }, [category, sort, frozenPrices, liked]);

  // Le tapis suit l'ordre du catalogue (filtre + tri)
  useEffect(() => {
    if (open) setOrder(visible.map((p) => p.id));
  }, [open, visible]);

  // Synchro scroll → tapis : la rangée qui passe au milieu du panneau est exposée sous le portique
  useEffect(() => {
    if (!open) return undefined;
    const root = dialogRef.current;
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((entry) => entry.isIntersecting);
        if (hit) selectRow(Number(hit.target.dataset.index));
      },
      { root, rootMargin: '-45% 0px -45% 0px' },
    );
    listRef.current.querySelectorAll('[data-index]').forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [open, visible]);

  const selectRow = (index) => selectProduct(visible[rowCenter(index, visible.length)].id);

  return html`
    <dialog ref=${dialogRef} className="shop" aria-labelledby="shop-title" onClose=${onClose}>
      <header className="shop__head">
        <h2 id="shop-title">Catalogue</h2>
        <p className="shop__count" aria-live="polite">${visible.length} article${visible.length > 1 ? 's' : ''}</p>
        <button type="button" className="shop__close" onClick=${onClose} aria-label="Fermer le catalogue">✕</button>
      </header>

      <div className="shop__tools">
        <div className="shop__filters" role="group" aria-label="Filtrer par catégorie">
          ${[{ id: 'all', label: 'Tout' }, ...CATEGORIES].map(
            (c) => html`
              <button
                key=${c.id}
                type="button"
                className="chip"
                aria-pressed=${category === c.id}
                aria-label=${`Catégorie : ${c.label}`}
                onClick=${() => setCategory(c.id)}
              >
                ${c.label}
              </button>
            `,
          )}
        </div>
        <label className="shop__sort">
          Trier
          <select value=${sort} onChange=${(e) => setSort(e.target.value)} aria-label="Trier les articles">
            ${Object.entries(SORTS).map(([value, s]) => html`<option key=${value} value=${value}>${s.label}</option>`)}
          </select>
        </label>
      </div>

      <ul className="shop__grid" ref=${listRef}>
        ${visible.map(
          (product, index) => html`
            <li key=${product.id} data-index=${index}>
              <${ProductCard}
                product=${product}
                price=${prices[product.id]}
                thumb=${thumbs[product.id]}
                onAdd=${onAdd}
                onFocusCard=${() => selectRow(index)}
              />
            </li>
          `,
        )}
      </ul>
    </dialog>
  `;
}

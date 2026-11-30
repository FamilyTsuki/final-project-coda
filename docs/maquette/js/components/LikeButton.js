import { html } from '../lib/html.js';
import { useLiked } from '../hooks/useShop.js';
import { toggleLike } from '../state/likes.js';

// Bouton « j'aime » : bascule, compteur = likes du catalogue + celui du visiteur
export default function LikeButton({ product, className = 'like' }) {
  const liked = useLiked().has(product.id);
  const count = product.likes + (liked ? 1 : 0);
  return html`
    <button
      type="button"
      className=${`${className}${liked ? ' is-liked' : ''}`}
      aria-pressed=${liked}
      aria-label=${`${liked ? 'Retirer mon j’aime' : 'J’aime'} : ${product.name}, ${count} j’aime`}
      onClick=${() => toggleLike(product.id)}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M2 10h4v11H2z M8 21h9.5a2 2 0 0 0 2-1.6l1.4-7A2 2 0 0 0 19 10h-5.3l.9-4.3A2 2 0 0 0 12.7 3.3L8 9.5z" />
      </svg>
      <span>${count}</span>
    </button>
  `;
}

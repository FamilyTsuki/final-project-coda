import { useRef } from 'react'
import { Link, useFetcher, useLoaderData, useRouteLoaderData } from 'react-router'
import '../assets/css/Home.css'
import { Comptoir, type CatalogItem } from '../components/Comptoir'
import { useCart } from '../hooks/useCart'
import { errorMessage } from '../services/http'
import type { homeLoader, PanierActionData, rootLoader } from '../routes/loaders'

export function Home() {
  const nextSectionRef = useRef<HTMLElement>(null)
  const { products, error } = useLoaderData<typeof homeLoader>()
  const { cart } = useRouteLoaderData<typeof rootLoader>('root')!
  const fetcher = useFetcher<PanierActionData>()
  const [cartMessage, setCartMessage] = useState('')
  const { addItem, canUseCart } = useCart()

  // On traduit le format de la BDD vers celui du Comptoir
  const items: CatalogItem[] = products.map((p) => ({
    id: p.id,
    name: p.nom,
    description: p.description ?? '',
    price: p.prix,
    stock: p.stock,
    trend: 0, // pas encore dans l'API
    likes: 0, // pas encore dans l'API
  }))

  const busyProductId =
    fetcher.state !== 'idle' ? Number(fetcher.formData?.get('produit_id')) : null

  const getQuantityInCart = (id: number) =>
    cart.items.find((item) => item.produit_id === id)?.quantite ?? 0

  const handleAddToCart = (item: CatalogItem) => {
    fetcher.submit(
      { intent: 'add', produit_id: String(item.id), nom: item.name },
      { method: 'post', action: '/panier' },
    )
  }

  const scrollToNext = () => {
    nextSectionRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="home">
      {/* ===== SECTION 1 : SURFACE (écran d'accueil) ===== */}
      <section className="home__section home__hero" id="surface">
        {/*
          ZONE DÉCOR : à remplir par la personne en charge des visuels
          (ciel, soleil, immeubles, dunes, engrenage...).
          Ce conteneur est en position absolue derrière le texte (z-index 0).
          Ex : <img className="home__decor-layer" src="..." alt="" />
        */}
        <div className="home__decor" aria-hidden="true" />

        <div className="home__content">
          <h1 className="home__title">COMPTOIR</h1>
          <p className="home__subtitle">DES CENDRES</p>
        </div>

        <button type="button" className="home__scroll-hint" onClick={scrollToNext}>
          Faites défiler pour descendre ↓
        </button>
      </section>

      {/* ===== SECTION 2 : LE COMPTOIR ===== */}
      <section
        className="home__section home__comptoir"
        id="comptoir"
        ref={nextSectionRef}
      >
        {error && <p role="alert">{error}</p>}
        {fetcher.data?.error && <p role="alert">{fetcher.data.error}</p>}
        {fetcher.data?.message && (
          <p role="status">
            {fetcher.data.message} <Link to="/panier">Voir le panier</Link>
          </p>
        )}
        {items.length > 0 && (
          <Comptoir
            items={items}
            onAddToCart={handleAddToCart}
            getQuantityInCart={getQuantityInCart}
            busyProductId={busyProductId}
          />
        )}
      </section>

    </div>
  )
}
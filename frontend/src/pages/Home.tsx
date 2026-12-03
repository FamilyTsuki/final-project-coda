import { useEffect, useRef, useState } from 'react'
import '../assets/css/Home.css'
import { Comptoir, type CatalogItem } from '../components/Comptoir'
import { getProducts } from '../services/products'
import { Navbar } from '../components/Navbar'
import { Footer } from '../components/Footer'
import { useCart } from '../hooks/useCart'
import { errorMessage } from '../services/http'

export function Home() {
  const nextSectionRef = useRef<HTMLElement>(null)
  const [items, setItems] = useState<CatalogItem[]>([])
  const [error, setError] = useState('')
  const [cartMessage, setCartMessage] = useState('')
  const { addItem, canUseCart } = useCart()

  useEffect(() => {
    getProducts()
      .then((products) =>
        // On traduit le format de la BDD vers celui du Comptoir
        setItems(
          products.map((p) => ({
            id: p.id,
            name: p.nom,
            description: p.description ?? '',
            price: p.prix,
            trend: 0, // pas encore dans l'API
            likes: 0, // pas encore dans l'API
          })),
        ),
      )
      .catch((err: Error) => setError(err.message))
  }, [])

  const handleAddToCart = (item: CatalogItem) => {
    setCartMessage('')
    addItem(item.id)
      .then(() => setCartMessage(`${item.name} a rejoint votre panier.`))
      .catch((err: unknown) => setCartMessage(errorMessage(err)))
  }

  const scrollToNext = () => {
    nextSectionRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="home">
      <Navbar />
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
        {cartMessage && <p role="status">{cartMessage}</p>}
        {items.length > 0 && (
          <Comptoir items={items} onAddToCart={canUseCart ? handleAddToCart : undefined} />
        )}
      </section>

      <Footer />
    </div>
  )
}
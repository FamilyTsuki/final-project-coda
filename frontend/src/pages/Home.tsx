import { useEffect, useRef, useState } from 'react'
import '../assets/css/Home.css'
import { Comptoir, type CatalogItem } from '../components/Comptoir'
import { getProducts, toggleProductLike } from '../services/products'
import { useCart } from '../hooks/useCart'
import { errorMessage } from '../services/http'
import { useLocation, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { prefersReducedMotion, useSceneReady } from '../scene3d/prefs'
import { ShopLevel } from '../scene3d/BunkerShop'

export function Home() {
  const nextSectionRef = useRef<HTMLElement>(null)
  const inBunker = useSceneReady()
  const [items, setItems] = useState<CatalogItem[]>([])
  const [error, setError] = useState('')
  const [cartMessage, setCartMessage] = useState('')
  const { addItem } = useCart()
  const { hash } = useLocation()
  const { user } = useAuth()
  const navigate = useNavigate()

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
            likes: p.likesCount ?? 0,
            liked: p.likedByMe ?? false,
          })),
        ),
      )
      .catch((err: Error) => setError(err.message))
  }, [user])

  //redirection login (invité)
  const handleLike = async (item: CatalogItem) => {
    if (!user || user.role === 'invite') {
      navigate('/login')
      return
    }

    try {
      const result = await toggleProductLike(item.id)
      setItems((prev) =>
        prev.map((p) =>
          p.id === result.produit_id ? { ...p, likes: result.likesCount, liked: result.liked } : p,
        ),
      )
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') {
        navigate('/login')
        return
      }
      setError('Impossible de liker ce produit pour le moment')
    }
  }

  const handleAddToCart = (item: CatalogItem) => {
    setCartMessage('')
    addItem(item.id)
      .then(() => setCartMessage(`${item.name} a rejoint votre panier.`))
      .catch((err: unknown) => setCartMessage(errorMessage(err)))
  }

  useEffect(() => {
    if (!cartMessage) return
    const timer = setTimeout(() => setCartMessage(''), 8000)
    return () => clearTimeout(timer)
  }, [cartMessage])

  useEffect(() => {
    if (!hash) return
    const target = document.getElementById(decodeURIComponent(hash.slice(1)))
    target?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
  }, [hash])

  const scrollToNext = () => {
    nextSectionRef.current?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }

  return (
    <div className="home">
      {/* ===== SECTION 1 : SURFACE (écran d'accueil) ===== */}
      <section className="home__section home__hero" id="surface" data-camera-stop="surface">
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
        className={`home__section home__comptoir${inBunker ? ' home__level' : ''}`}
        id="comptoir"
        tabIndex={-1}
        data-camera-stop="0"
        data-camera-view={inBunker ? 'zoom' : 'wide'}
        ref={nextSectionRef}
      >
        {error && <p role="alert">{error}</p>}
        <p role="status" className="home__cart-message">
          {cartMessage}
        </p>
        {items.length > 0 &&
          (inBunker ? (
            <ShopLevel
              items={items}
              onAddToCart={handleAddToCart}
              onLike={handleLike}
              message={cartMessage}
            />
          ) : (
            <Comptoir items={items} onAddToCart={handleAddToCart} onLike={handleLike} />
          ))}
      </section>
    </div>
  )
}

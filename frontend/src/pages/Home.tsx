import { useEffect, useRef, useState } from 'react'
import '../assets/css/Home.css'
import { Comptoir, type CatalogItem } from '../components/Comptoir'
import { getProducts, toggleProductLike } from '../services/products'
import { productImageUrl } from '../services/catalog'
import { useCart } from '../hooks/useCart'
import { errorMessage } from '../services/http'
import { useLocation, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { Machinery } from '../components/home/Machinery'
import { HeroClockwork } from '../components/home/machinery/HeroClockwork'
import { Walkway } from '../components/home/machinery/Walkway'

export function Home() {
  const nextSectionRef = useRef<HTMLElement>(null)
  const [items, setItems] = useState<CatalogItem[]>([])
  const [error, setError] = useState('')
  const [cartMessage, setCartMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)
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
            stock: p.stock,
            trend: p.priceTrend,
            change: p.priceChangePercent ?? 0,
            likes: p.likesCount ?? 0,
            liked: p.likedByMe ?? false,
            image: productImageUrl(p.id),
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

  const handlePriceChange = (itemId: number, price: number) => {
    setItems((previous) =>
      previous.map((item) => {
        if (item.id !== itemId || item.price === price) {
          return item
        }
        const change = Math.round(((price - item.price) / item.price) * 1000) / 10
        let trend: CatalogItem['trend'] = 'down'
        if (price > item.price) {
          trend = 'up'
        }
        return { ...item, price, trend, change }
      }),
    )
  }

  const handleAddToCart = (item: CatalogItem) => {
    setCartMessage(null)
    addItem(item.id)
      .then(() => {
        setCartMessage({ tone: 'success', text: `${item.name} a rejoint votre panier.` })
      })
      .catch((err: unknown) => setCartMessage({ tone: 'error', text: errorMessage(err) }))
  }

  useEffect(() => {
    if (cartMessage === null) {
      return
    }
    const timer = window.setTimeout(() => setCartMessage(null), 4000)
    return () => window.clearTimeout(timer)
  }, [cartMessage])

  useEffect(() => {
    if (!hash) return
    const target = document.getElementById(decodeURIComponent(hash.slice(1)))
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    target?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
    target?.focus({ preventScroll: true })
  }, [hash])

  const scrollToNext = () => {
    const section = nextSectionRef.current
    if (!section) {
      return
    }
    let behavior: ScrollBehavior = 'smooth'
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      behavior = 'auto'
    }
    section.scrollIntoView({ behavior })
    section.focus({ preventScroll: true })
  }

  return (
    <div className="home home--machinery">
      <Machinery />

      {/* ===== SECTION 1 : SURFACE (écran d'accueil) ===== */}
      <section className="home__section home__hero" id="surface">
        {/*
          ZONE DÉCOR : à remplir par la personne en charge des visuels
          (ciel, soleil, immeubles, dunes, engrenage...).
          Ce conteneur est en position absolue derrière le texte (z-index 0).
          Ex : <img className="home__decor-layer" src="..." alt="" />
        */}
        <div className="home__decor" aria-hidden="true" />

        <HeroClockwork>
          <h1 className="home__title">
            Comptoir <span className="home__subtitle">des Cendres</span>
          </h1>
        </HeroClockwork>

        <button type="button" className="home__scroll-hint" onClick={scrollToNext}>
          Voir le Comptoir <span aria-hidden="true">↓</span>
        </button>
      </section>

      {/* ===== SECTION 2 : LE COMPTOIR ===== */}
      <section
        className="home__section home__comptoir"
        id="comptoir"
        tabIndex={-1}
        aria-label="Le Comptoir"
        ref={nextSectionRef}
      >
        <Walkway className="home__walkway" />
        {error && <p role="alert">{error}</p>}
        <div className="home__toast-region" role="status" aria-live="polite">
          {cartMessage && <p className={`home__toast home__toast--${cartMessage.tone}`}>{cartMessage.text}</p>}
        </div>
        {items.length > 0 && (
          <Comptoir
            items={items}
            onAddToCart={handleAddToCart}
            onLike={handleLike}
            onPriceChange={handlePriceChange}
          />
        )}
      </section>
    </div>
  )
}

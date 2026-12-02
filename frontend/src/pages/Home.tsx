import { useRef } from 'react'
import '../assets/css/Home.css'
import { Comptoir } from '../components/Comptoir'

export function Home() {
  const nextSectionRef = useRef<HTMLElement>(null)

  const scrollToNext = () => {
    nextSectionRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="home">
      {/* ===== SECTION 1 : SURFACE (écran d'accueil) ===== */}
      <section className="home__section home__hero" id="surface">
        {/*
          ZONE DÉCOR >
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

      {/* ===== COMPTOIR ===== */}
      <section
        className="home__section home__comptoir"
        id="comptoir"
        ref={nextSectionRef}
      >
        <Comptoir />
      </section>
    </div>
  )
}
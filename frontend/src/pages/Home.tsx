import { useRef } from 'react'
import '../assets/css/Home.css'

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

      {/* ===== SECTION 2 : à compléter (la page défile jusqu'ici) ===== */}
      <section
        className="home__section home__next"
        id="section-2"
        ref={nextSectionRef}
      >
        <div className="home__decor" aria-hidden="true" />
        <div className="home__content">
          <h2 className="home__heading">Section suivante</h2>
          <p>Contenu à venir.</p>
        </div>
      </section>
    </div>
  )
}
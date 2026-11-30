import { useCallback, useEffect, useState } from 'react';
import { html } from '../lib/html.js';
import { BELT_PRODUCTS, FLOORS, SHOP_FLOOR } from '../data/catalog.js';
import { setOrder } from '../state/shop.js';
import { useSulfurAlert } from '../hooks/useSulfur.js';
import SceneCanvas from './SceneCanvas.js';
import Header from './Header.js';
import LevelSection from './LevelSection.js';
import AlertFrame from './AlertFrame.js';
import CatalogTerminal from './CatalogTerminal.js';
import { setCatalogOpen as setSceneCatalog } from '../state/ui.js';

export default function App() {
  const alert = useSulfurAlert();
  const [cartCount, setCartCount] = useState(0);
  const [catalogOpen, setCatalogOpen] = useState(false);

  // Alerte rouge : un attribut sur <html> bascule toute la palette CSS
  useEffect(() => {
    const root = document.documentElement;
    if (alert) root.dataset.alert = 'rouge';
    else delete root.dataset.alert;
  }, [alert]);

  const addToCart = useCallback(() => setCartCount((count) => count + 1), []);
  // Ouvrir le catalogue : on se place au comptoir (la caméra garde le tapis en vue)
  const openCatalog = useCallback(() => {
    document.getElementById(FLOORS[SHOP_FLOOR].id)?.scrollIntoView({ behavior: 'auto' });
    setSceneCatalog(true);
    setCatalogOpen(true);
  }, []);
  const closeCatalog = useCallback(() => {
    // Hors catalogue, le tapis revient à son ordre de base : les plus likés d'abord
    setOrder(BELT_PRODUCTS.map((p) => p.id));
    setSceneCatalog(false);
    setCatalogOpen(false);
  }, []);

  return html`
    <a className="skip-link" href="#niveau-1">Aller directement à la boutique</a>
    <${SceneCanvas} />
    <${AlertFrame} active=${alert} />
    <${Header} cartCount=${cartCount} onOpenCatalog=${openCatalog} />
    <main className="page">
      <section id="surface" className="surface" data-camera-stop="surface" aria-labelledby="titre-boutique">
        <h1 id="titre-boutique" className="sr-only">Le Comptoir des Cendres, boutique de la zone franche</h1>
      </section>
      ${FLOORS.map(
        (floor, i) => html`<${LevelSection} key=${floor.id} floor=${floor} index=${i} onAdd=${addToCart} onOpenCatalog=${openCatalog} />`,
      )}
    </main>
    <${CatalogTerminal} open=${catalogOpen} onClose=${closeCatalog} onAdd=${addToCart} />
  `;
}

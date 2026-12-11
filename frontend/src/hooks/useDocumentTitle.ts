import { useEffect } from 'react'
import { useLocation } from 'react-router'

const SITE_NAME = 'Le Comptoir des Cendres'

const EXACT_TITLES: Record<string, string> = {
  '/': 'Accueil',
  '/login': 'Connexion',
  '/register': 'Inscription',
  '/verify': 'Vérification en deux étapes',
  '/profil': 'Mon profil',
  '/mentions-legales': 'Mentions légales',
  '/panier': 'Mon panier',
  '/commande/livraison': 'Livraison',
  '/planning': 'Chronomètre de la colonie',
  '/journal': 'Journal des survivants',
  '/inventaire': 'Coffre du citoyen',
  '/moniteur': 'Moniteur de toxicité',
  '/contact': 'Bureau de poste',
  '/votes': 'Votes du conseil de la colonie',
  '/401': 'Accès refusé',
  '/admin': 'Administration',
  '/admin/utilisateurs': 'Utilisateurs · Administration',
  '/admin/produits': 'Produits · Administration',
  '/admin/commandes': 'Commandes · Administration',
  '/admin/remises': 'Remises · Administration',
  '/admin/telegraphe': 'Télégraphe · Administration',
  '/admin/reception': 'Boîte de réception · Administration',
  '/admin/votes': 'Votes · Administration',
}

const PATTERN_TITLES: [RegExp, string][] = [
  [/^\/commande\/[^/]+\/paiement$/, 'Paiement'],
  [/^\/commande\/[^/]+\/confirmation$/, 'Confirmation de commande'],
  [/^\/factures\/[^/]+$/, 'Facture'],
]

export function pageTitle(pathname: string): string {
  let path = pathname
  if (path.length > 1 && path.endsWith('/')) {
    path = path.slice(0, -1)
  }
  if (EXACT_TITLES[path]) {
    return EXACT_TITLES[path]
  }
  for (const [pattern, title] of PATTERN_TITLES) {
    if (pattern.test(path)) {
      return title
    }
  }
  return 'Page introuvable'
}

export function useDocumentTitle() {
  const { pathname } = useLocation()

  useEffect(() => {
    document.title = `${pageTitle(pathname)} · ${SITE_NAME}`
  }, [pathname])
}

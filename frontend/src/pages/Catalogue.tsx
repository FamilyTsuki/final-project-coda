import { useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../hooks/useCart'
import { useAsync } from '../hooks/useAsync'
import { hasPermission } from '../config/permissions'
import { fetchCatalog, fetchCategories, toggleLike } from '../services/catalog'
import { errorMessage } from '../services/http'
import type { CatalogProduct, Category } from '../types/shop'
import { PageHeader } from '../components/ui/PageHeader'
import { FilterChips, type ChipOption } from '../components/ui/FilterChips'
import { SelectField, TextField } from '../components/ui/FormFields'
import { AsyncContent } from '../components/ui/AsyncContent'
import { StatusMessage } from '../components/ui/StatusMessage'
import { ProductCard } from '../components/shop/ProductCard'
import '../assets/css/shop.css'

type SortKey = 'likes' | 'prix-asc' | 'prix-desc' | 'nom'

const SORT_OPTIONS = [
  { value: 'likes', label: 'Les plus aimés' },
  { value: 'prix-asc', label: 'Prix croissant' },
  { value: 'prix-desc', label: 'Prix décroissant' },
  { value: 'nom', label: 'Ordre alphabétique' },
] as const satisfies readonly { value: SortKey; label: string }[]

const NOTES = ['Le plus aimé', 'Indispensable', 'Coup de cœur !'] as const

type CatalogData = {
  products: CatalogProduct[]
  categories: Category[]
}

function isSortKey(value: string): value is SortKey {
  return SORT_OPTIONS.some((option) => option.value === value)
}

function sortProducts(products: readonly CatalogProduct[], sort: SortKey): CatalogProduct[] {
  const sorted = [...products]
  switch (sort) {
    case 'likes':
      return sorted.sort((a, b) => (b.likes ?? 0) - (a.likes ?? 0))
    case 'prix-asc':
      return sorted.sort((a, b) => a.prix - b.prix)
    case 'prix-desc':
      return sorted.sort((a, b) => b.prix - a.prix)
    case 'nom':
      return sorted.sort((a, b) => a.nom.localeCompare(b.nom, 'fr'))
  }
}

function categoryOptions(data: CatalogData): ChipOption<string>[] {
  const ids = new Set(data.products.map((product) => product.id_categorie).filter((id): id is number => id !== null))
  const named = data.categories.filter((category) => ids.has(category.id))
  const options = named.length > 0
    ? named.map((category) => ({ value: String(category.id), label: category.nom }))
    : [...ids].sort((a, b) => a - b).map((id) => ({ value: String(id), label: `Catégorie ${id}` }))
  return [{ value: 'all', label: 'Tout' }, ...options]
}

export function Catalogue() {
  const { user } = useAuth()
  const { addItem, canUseCart } = useCart()
  const canLike = hasPermission(user?.role, 'products:like')
  const [category, setCategory] = useState('all')
  const [sort, setSort] = useState<SortKey>('likes')
  const [search, setSearch] = useState('')
  const [pendingId, setPendingId] = useState<number | null>(null)
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)

  const catalog = useAsync<CatalogData>(async (signal) => {
    const [products, categories] = await Promise.all([fetchCatalog(signal), fetchCategories(signal)])
    return { products, categories }
  }, 'catalogue')

  const visible = useMemo(() => {
    if (!catalog.data) return []
    const query = search.trim().toLocaleLowerCase('fr')
    const filtered = catalog.data.products.filter(
      (product) =>
        (category === 'all' || String(product.id_categorie) === category) &&
        (query === '' || product.nom.toLocaleLowerCase('fr').includes(query)),
    )
    return sortProducts(filtered, sort)
  }, [catalog.data, category, search, sort])

  const notes = useMemo(() => {
    const ranking = sortProducts(catalog.data?.products ?? [], 'likes').filter((product) => (product.likes ?? 0) > 0)
    return new Map(ranking.slice(0, NOTES.length).map((product, index) => [product.id, NOTES[index]]))
  }, [catalog.data])

  const categoryName = (id: number | null): string | null =>
    catalog.data?.categories.find((entry) => entry.id === id)?.nom ?? null

  const handleAdd = async (product: CatalogProduct) => {
    setPendingId(product.id)
    setFeedback(null)
    try {
      await addItem(product.id)
      setFeedback({ tone: 'success', text: `${product.nom} a rejoint votre panier.` })
    } catch (error) {
      setFeedback({ tone: 'error', text: errorMessage(error) })
    } finally {
      setPendingId(null)
    }
  }

  const handleLike = async (product: CatalogProduct) => {
    setFeedback(null)
    try {
      const result = await toggleLike(product.id)
      catalog.setData((previous) =>
        previous && {
          ...previous,
          products: previous.products.map((entry) => {
            if (entry.id !== product.id) return entry
            const delta = result.liked === Boolean(entry.liked) ? 0 : result.liked ? 1 : -1
            return { ...entry, liked: result.liked, likes: result.likes ?? (entry.likes ?? 0) + delta }
          }),
        },
      )
    } catch (error) {
      setFeedback({ tone: 'error', text: errorMessage(error) })
    }
  }

  return (
    <section className="catalogue" aria-labelledby="catalogue-title">
      <PageHeader kicker="La bourse du cuivre" title="Catalogue" titleId="catalogue-title">
        {catalog.data && (
          <p className="catalogue__count" aria-live="polite">
            {visible.length} article{visible.length > 1 ? 's' : ''}
          </p>
        )}
      </PageHeader>

      <AsyncContent
        data={catalog.data}
        loading={catalog.loading}
        error={catalog.error}
        onRetry={catalog.reload}
        loadingLabel="Ouverture des caisses…"
      >
        {(data) => (
          <>
            <div className="catalogue__toolbar">
              <FilterChips label="Filtrer par catégorie" options={categoryOptions(data)} value={category} onChange={setCategory} />
              <div className="catalogue__controls">
                <TextField
                  label="Rechercher"
                  type="search"
                  value={search}
                  placeholder="Nom de l’article…"
                  onChange={(event) => setSearch(event.target.value)}
                />
                <SelectField
                  label="Trier"
                  value={sort}
                  options={SORT_OPTIONS}
                  onChange={(event) => {
                    if (isSortKey(event.target.value)) setSort(event.target.value)
                  }}
                />
              </div>
            </div>

            {feedback && <StatusMessage tone={feedback.tone}>{feedback.text}</StatusMessage>}

            {visible.length === 0 ? (
              <p className="empty-state">Aucun article ne correspond à votre recherche.</p>
            ) : (
              <ul className="catalogue__grid">
                {visible.map((product) => (
                  <li key={product.id}>
                    <ProductCard
                      product={product}
                      categoryName={categoryName(product.id_categorie)}
                      note={notes.get(product.id)}
                      canLike={canLike}
                      canBuy={canUseCart}
                      pending={pendingId === product.id}
                      onLike={handleLike}
                      onAdd={handleAdd}
                    />
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </AsyncContent>
    </section>
  )
}

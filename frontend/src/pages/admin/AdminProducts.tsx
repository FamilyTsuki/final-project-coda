import { useCallback, useMemo, useState } from 'react'
import { useAsync } from '../../hooks/useAsync'
import {
  createProduct,
  deleteProduct,
  fetchCatalog,
  fetchCategories,
  updateProduct,
  uploadProductImage,
} from '../../services/catalog'
import type { CatalogProduct, Category, ProductInput } from '../../types/shop'
import { formatShortTokens } from '../../utils/format'
import { PageHeader } from '../../components/ui/PageHeader'
import { CopperPanel } from '../../components/ui/CopperPanel'
import { AsyncContent } from '../../components/ui/AsyncContent'
import { DataTable, type Column } from '../../components/ui/DataTable'
import { SelectField, TextField } from '../../components/ui/FormFields'
import { Button } from '../../components/ui/Button'
import { PriceTrend } from '../../components/ui/PriceTrend'
import { StatusMessage } from '../../components/ui/StatusMessage'
import { ProductEditor } from '../../components/admin/ProductEditor'
import '../../assets/css/admin.css'
import { sendLogBeacon } from '../../services/beaconLogger'

const LOW_STOCK = 10

type CatalogData = {
  products: CatalogProduct[]
  categories: Category[]
}

type EditorState = { mode: 'closed' } | { mode: 'create' } | { mode: 'edit'; product: CatalogProduct }

function StockCell({ stock }: { stock: number }) {
  if (stock <= 0) return <span className="stock stock--out">Rupture</span>
  if (stock < LOW_STOCK) return <span className="stock stock--low">{stock}</span>
  return <span>{stock}</span>
}

export function AdminProducts() {
  const catalog = useAsync<CatalogData>(async (signal) => {
    const [products, categories] = await Promise.all([fetchCatalog(signal), fetchCategories(signal)])
    return { products, categories }
  }, 'admin-products')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [editor, setEditor] = useState<EditorState>({ mode: 'closed' })
  const [feedback, setFeedback] = useState<string | null>(null)
  const { setData } = catalog

  const categories = catalog.data?.categories ?? []
  const categoryName = (id: number | null) => categories.find((entry) => entry.id === id)?.nom ?? (id === null ? '—' : `#${id}`)

  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('fr')
    return (catalog.data?.products ?? []).filter(
      (product) =>
        (category === 'all' || String(product.id_categorie) === category) &&
        (query === '' || product.nom.toLocaleLowerCase('fr').includes(query)),
    )
  }, [catalog.data, search, category])

  const closeEditor = useCallback(() => setEditor({ mode: 'closed' }), [])

  const replaceProducts = (updater: (products: CatalogProduct[]) => CatalogProduct[]) =>
    setData((previous) => previous && { ...previous, products: updater(previous.products) })

  const handleSave = async (input: ProductInput, image: Blob | null) => {
    if (editor.mode === 'edit') {
      const saved = await updateProduct(editor.product.id, input)
      if (image) {
        await uploadProductImage(saved.id, image)
      }
      replaceProducts((products) => products.map((entry) => (entry.id === saved.id ? { ...entry, ...saved } : entry)))
      setFeedback(`« ${saved.nom} » a été mis à jour.`)
      sendLogBeacon('audit', {
        action: 'MODIFICATION',
        entite: 'produit',
        entiteId: saved.id,
        details: { source: 'admin-ui', nom: saved.nom },
      })
    } else {
      const saved = await createProduct(input)
      if (image) {
        await uploadProductImage(saved.id, image)
      }
      replaceProducts((products) => [...products, saved])
      setFeedback(`« ${saved.nom} » a rejoint le catalogue.`)
      sendLogBeacon('audit', {
        action: 'CREATION',
        entite: 'produit',
        entiteId: saved.id,
        details: { source: 'admin-ui', nom: saved.nom },
      })
    }
    closeEditor()
  }

  const handleDelete = async (product: CatalogProduct) => {
    await deleteProduct(product.id)
    replaceProducts((products) => products.filter((entry) => entry.id !== product.id))
    setFeedback(`« ${product.nom} » a été retiré du catalogue.`)
    sendLogBeacon('audit', {
      action: 'SUPPRESSION',
      entite: 'produit',
      entiteId: product.id,
      details: { source: 'admin-ui', nom: product.nom },
    })
    closeEditor()
  }

  const columns: readonly Column<CatalogProduct>[] = [
    { key: 'nom', header: 'Produit', render: (row) => row.nom },
    { key: 'categorie', header: 'Cat.', render: (row) => categoryName(row.id_categorie) },
    {
      key: 'prix',
      header: 'Prix',
      numeric: true,
      render: (row) => (
        <span className="price-cell">
          {formatShortTokens(row.prix)} <PriceTrend value={row.tendance} />
        </span>
      ),
    },
    { key: 'stock', header: 'Stock', numeric: true, render: (row) => <StockCell stock={row.stock} /> },
    { key: 'likes', header: 'Likes', numeric: true, render: (row) => row.likes ?? '—' },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <Button variant="link" onClick={() => setEditor({ mode: 'edit', product: row })} aria-label={`Éditer ${row.nom}`}>
          Éditer
        </Button>
      ),
    },
  ]

  const categoryOptions = [
    { value: 'all', label: 'Toutes catégories' },
    ...categories.map((entry) => ({ value: String(entry.id), label: entry.nom })),
  ]

  return (
    <section aria-labelledby="admin-products-title">
      <PageHeader kicker="Gestion du catalogue · éditeur" title="Produits" titleId="admin-products-title">
        <Button onClick={() => setEditor({ mode: 'create' })}>+ Nouveau</Button>
      </PageHeader>

      <div className={`admin-split${editor.mode === 'closed' ? '' : ' admin-split--open'}`}>
        <CopperPanel className="admin-block">
          <div className="admin-toolbar">
            <TextField
              label="Rechercher un produit"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            {categories.length > 0 && (
              <SelectField
                label="Catégorie"
                options={categoryOptions}
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              />
            )}
          </div>
          {feedback && <StatusMessage tone="success">{feedback}</StatusMessage>}
          <AsyncContent data={catalog.data} loading={catalog.loading} error={catalog.error} onRetry={catalog.reload}>
            {() => (
              <DataTable
                caption="Produits du catalogue"
                columns={columns}
                rows={filtered}
                rowKey={(row) => row.id}
                empty="Aucun produit ne correspond."
              />
            )}
          </AsyncContent>
        </CopperPanel>

        {editor.mode !== 'closed' && (
          <ProductEditor
            key={editor.mode === 'edit' ? editor.product.id : 'new'}
            product={editor.mode === 'edit' ? editor.product : null}
            categories={categories}
            onSave={handleSave}
            onDelete={handleDelete}
            onClose={closeEditor}
          />
        )}
      </div>
    </section>
  )
}

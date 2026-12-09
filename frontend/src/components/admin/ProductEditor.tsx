import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import type { CatalogProduct, Category, ProductInput } from '../../types/shop'
import { productImageUrl } from '../../services/catalog'
import { errorMessage } from '../../services/http'
import { compressImage } from '../../utils/compressImage'
import { Button } from '../ui/Button'
import { SelectField, TextAreaField, TextField } from '../ui/FormFields'
import { StatusMessage } from '../ui/StatusMessage'
import '../../assets/css/admin.css'

type ProductEditorProps = {
  product: CatalogProduct | null
  categories: readonly Category[]
  onSave: (input: ProductInput, image: Blob | null) => Promise<void>
  onDelete: (product: CatalogProduct) => Promise<void>
  onClose: () => void
}

type Errors = Partial<Record<'nom' | 'prix' | 'stock', string>>

function toInput(product: CatalogProduct | null): ProductInput {
  return {
    nom: product?.nom ?? '',
    description: product?.description ?? '',
    prix: product?.prix ?? 0,
    stock: product?.stock ?? 0,
    id_categorie: product?.id_categorie ?? null,
  }
}

function validate(values: ProductInput): Errors {
  const errors: Errors = {}
  if (values.nom.trim().length < 2) errors.nom = 'Le nom est obligatoire.'
  if (!Number.isInteger(values.prix) || values.prix < 0) errors.prix = 'Prix entier positif attendu.'
  if (!Number.isInteger(values.stock) || values.stock < 0) errors.stock = 'Stock entier positif attendu.'
  return errors
}

export function ProductEditor({ product, categories, onSave, onDelete, onClose }: ProductEditorProps) {
  const [values, setValues] = useState<ProductInput>(() => toInput(product))
  const [errors, setErrors] = useState<Errors>({})
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [image, setImage] = useState<Blob | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(() => {
    if (product) {
      return productImageUrl(product.id)
    }
    return null
  })
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const opener = document.activeElement
    headingRef.current?.focus()
    return () => {
      if (opener instanceof HTMLElement && opener.isConnected) {
        opener.focus()
        return
      }
      document.getElementById('contenu-admin')?.focus()
    }
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  useEffect(() => {
    return () => {
      if (previewUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  const handleImageChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }
    setError(null)
    try {
      const compressed = await compressImage(file)
      setImage(compressed)
      setPreviewUrl(URL.createObjectURL(compressed))
    } catch (caught) {
      setError(errorMessage(caught))
    }
  }

  const update = <K extends keyof ProductInput>(key: K, value: ProductInput[K]) =>
    setValues((previous) => ({ ...previous, [key]: value }))

  const run = async (action: () => Promise<void>) => {
    setPending(true)
    setError(null)
    try {
      await action()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Action impossible.')
      setPending(false)
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length > 0) return
    void run(() => onSave({ ...values, nom: values.nom.trim(), description: values.description.trim() }, image))
  }

  const categoryOptions = [
    { value: '', label: 'Sans catégorie' },
    ...categories.map((category) => ({ value: String(category.id), label: category.nom })),
  ]

  return (
    <aside className="panel drawer" aria-labelledby="product-editor-title">
      <div className="drawer__header">
        <div>
          <p className="page-header__kicker">{product ? 'Édition' : 'Nouveau produit'}</p>
          <h2 className="drawer__title" id="product-editor-title" tabIndex={-1} ref={headingRef}>
            {product ? product.nom : 'Ajouter au catalogue'}
          </h2>
        </div>
        <button type="button" className="drawer__close" onClick={onClose} aria-label="Fermer le tiroir d’édition">
          <i className="fa-solid fa-xmark" aria-hidden="true" />
        </button>
      </div>

      {previewUrl && <img className="drawer__preview" src={previewUrl} alt="Aperçu de l’image du produit" />}

      <form className="form-grid" onSubmit={handleSubmit} noValidate>
        <TextField
          label="Nom"
          required
          value={values.nom}
          error={errors.nom}
          onChange={(event) => update('nom', event.target.value)}
        />
        {categories.length > 0 ? (
          <SelectField
            label="Catégorie"
            options={categoryOptions}
            value={values.id_categorie === null ? '' : String(values.id_categorie)}
            onChange={(event) => update('id_categorie', event.target.value ? Number(event.target.value) : null)}
          />
        ) : (
          <TextField
            label="Identifiant de catégorie"
            type="number"
            min={1}
            value={values.id_categorie ?? ''}
            onChange={(event) => update('id_categorie', event.target.value ? Number(event.target.value) : null)}
          />
        )}
        <div className="form-grid form-grid--2">
          <TextField
            label="Stock"
            type="number"
            min={0}
            step={1}
            required
            value={values.stock}
            error={errors.stock}
            onChange={(event) => update('stock', event.target.valueAsNumber)}
          />
          <TextField
            label="Prix actuel (jetons)"
            type="number"
            min={0}
            step={1}
            required
            value={values.prix}
            error={errors.prix}
            onChange={(event) => update('prix', event.target.valueAsNumber)}
          />
        </div>
        <TextField
          label="Image"
          type="file"
          accept="image/*"
          hint="Compressée en WebP avant l’envoi."
          onChange={(event) => void handleImageChange(event)}
        />
        <TextAreaField
          label="Description"
          value={values.description}
          onChange={(event) => update('description', event.target.value)}
        />
        {error && <StatusMessage tone="error">{error}</StatusMessage>}
        <div className="drawer__actions">
          <Button type="submit" disabled={pending}>
            Enregistrer
          </Button>
          <Button variant="ghost" onClick={onClose} disabled={pending}>
            Annuler
          </Button>
          {product &&
            (confirmDelete ? (
              <Button variant="danger" onClick={() => void run(() => onDelete(product))} disabled={pending}>
                Confirmer la suppression
              </Button>
            ) : (
              <Button variant="danger" onClick={() => setConfirmDelete(true)} disabled={pending}>
                Supprimer
              </Button>
            ))}
        </div>
      </form>
    </aside>
  )
}

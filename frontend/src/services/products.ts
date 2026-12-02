const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export type Product = {
  id: number
  id_categorie: number | null
  nom: string
  description: string | null
  prix: number
  stock: number
}

export async function getProducts(): Promise<Product[]> {
  const response = await fetch(`${API_URL}/products`)
  if (!response.ok) throw new Error('Impossible de charger les produits')
  return response.json()
}
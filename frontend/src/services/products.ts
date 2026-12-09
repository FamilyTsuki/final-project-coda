const API_URL = import.meta.env.VITE_API_URL || '/api'

export type Product = {
  id: number;
  id_categorie: number | null;
  nom: string;
  description: string | null;
  prix: number;
  stock: number;
  likesCount: number;
  likedByMe?: boolean;
  priceTrend: 'up' | 'down' | 'stable';
  priceChangePercent: number;
};

export type LikeResponse = {
  user_id: number;
  produit_id: number;
  liked: boolean;
  likesCount: number;
};

export async function getProducts(): Promise<Product[]> {
  const response = await fetch(`${API_URL}/products`, {
    credentials: "include",
  });
  if (!response.ok) throw new Error('Impossible de charger les produits');
  return response.json()
}

export async function toggleProductLike(productId: number): Promise<LikeResponse> {
  const response = await fetch(`${API_URL}/products/${productId}/like`, {
    method: "POST",
    credentials: "include",
  });

  if (response.status === 401) {
    throw new Error("UNAUTHORIZED");
  }
  if (!response.ok) {
    throw new Error("impossible d'enregister votre vote")
  }
  return response.json()
}
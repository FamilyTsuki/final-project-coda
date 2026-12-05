export type ShopState = { order: string[]; selected: number }
export function selectItem(index: number): void
export function setOrder(ids: string[]): void
export function subscribeShop(listener: () => void): () => void
export function getShop(): ShopState

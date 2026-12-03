import { useSyncExternalStore } from 'react'
import * as cart from '../context/cartStore'

export function useCart() {
  const state = useSyncExternalStore(cart.subscribe, cart.getSnapshot)
  return {
    ...state,
    count: state.lines.reduce((total, line) => total + line.quantite, 0),
    refresh: cart.refresh,
    addItem: cart.addItem,
    clearDiscount: cart.clearDiscount,
  }
}

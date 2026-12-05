import { BELT_PRODUCTS } from '../data/catalog.js'

const listeners = new Set()
let state = { order: BELT_PRODUCTS.map((point) => point.id), selected: 0 }

function commit(next) {
  state = next
  listeners.forEach((fn) => fn())
}

export function selectItem(index) {
  const selected = Math.min(state.order.length - 1, Math.max(0, index))
  if (selected !== state.selected) {
    commit({ ...state, selected })
  }
}

export function selectProduct(id) {
  const index = state.order.indexOf(id)
  if (index >= 0) {
    selectItem(index)
  }
}

export function setOrder(ids) {
  if (
    ids.length === state.order.length &&
    ids.every((id, itemIndex) => id === state.order[itemIndex])
  ) {
    return
  }
  const current = state.order[state.selected]
  const index = ids.indexOf(current)
  let nextSelected = 0
  if (index >= 0) {
    nextSelected = index
  }
  commit({ order: ids, selected: nextSelected })
}

export function subscribeShop(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const getShop = () => state

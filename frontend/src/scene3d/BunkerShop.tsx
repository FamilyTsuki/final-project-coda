import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
} from 'react'
import type { CatalogItem } from '../components/Comptoir'
import { assignModels } from './beltModels'
import { CatalogDialog } from './CatalogDialog'
import { ProductDetailCard } from './ProductDetailCard'
import { getShop, selectItem, setOrder, subscribeShop } from './state/shop.js'
import { setCatalogOpen, setTerminalFocus } from './state/ui.js'

type Props = {
  items: CatalogItem[]
  onLike: (item: CatalogItem) => void
  onAddToCart: (item: CatalogItem) => void
  message?: string
}

const SHOP_LEVEL = 0


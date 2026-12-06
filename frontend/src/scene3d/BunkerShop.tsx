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

export function ShopLevel({ items, onLike, onAddToCart, message = '' }: Props) {
  const titleId = useId()
  const dialogRef = useRef<HTMLDialogElement>(null)

  const modelOf = useMemo(() => {
    const byId = [...items].sort((first, second) => first.id - second.id)
    const models = assignModels(byId.map((item) => item.name))
    return new Map(byId.map((item, modelIndex) => [item.id, models[modelIndex]]))
  }, [items])

  const belt = useMemo(
    () =>
      [...items]
        .filter((item) => modelOf.get(item.id))
        .sort((first, second) => second.likes - first.likes),
    [items, modelOf],
  )
  const order = belt.map((item) => modelOf.get(item.id) as string)
  const orderKey = order.join(',')

  const filledRef = useRef(false)
  useEffect(() => {
    if (orderKey) {
      setOrder(orderKey.split(','))
    } else {
      setOrder([])
    }
    if (orderKey && !filledRef.current) {
      filledRef.current = true
      selectItem(0)
    }
  }, [orderKey])

  const { selected } = useSyncExternalStore(subscribeShop, getShop)
  const index = Math.min(selected, Math.max(belt.length - 1, 0))
  const current = belt[index]

  const shownRef = useRef(index)
  const [announce, setAnnounce] = useState('')
  useEffect(() => {
    if (shownRef.current === index || !current) {
      return
    }
    shownRef.current = index
    setAnnounce(
      `Objet ${index + 1} sur ${belt.length} : ${current.name}, ${current.price.toLocaleString('fr-FR')} jetons`,
    )
  }, [index, current, belt.length])

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.target instanceof HTMLSelectElement || event.target instanceof HTMLInputElement) {
      return
    }
    if (event.target instanceof Element && event.target.closest('dialog')) {
      return
    }
    if (event.key === 'ArrowLeft') {
      selectItem(index - 1)
    }
    if (event.key === 'ArrowRight') {
      selectItem(index + 1)
    }
  }

  const openCatalog = () => {
    setCatalogOpen(true)
    dialogRef.current?.showModal()
  }
  const closeCatalog = () => dialogRef.current?.close()

  useEffect(() => {
    const onSkip = (event: Event) => {
      event.preventDefault()
      document.getElementById('comptoir')?.scrollIntoView({ block: 'start' })
      for (const button of document.querySelectorAll<HTMLElement>(
        '.catalog-open-btn, .console-btn',
      )) {
        button.focus({ preventScroll: true })
        if (document.activeElement === button) {
          break
        }
      }
      setCatalogOpen(true)
      dialogRef.current?.showModal()
    }
    window.addEventListener('catalog:open', onSkip)
    return () => window.removeEventListener('catalog:open', onSkip)
  }, [])

  if (!current) {
    return null
  }

  const arrows = [
    {
      side: -1,
      label: 'Objet précédent sur le tapis',
      keys: 'ArrowLeft',
      path: 'M15 5 L8 12 L15 19',
      disabled: index === 0,
    },
    {
      side: 1,
      label: 'Objet suivant sur le tapis',
      keys: 'ArrowRight',
      path: 'M9 5 L16 12 L9 19',
      disabled: index === belt.length - 1,
    },
  ]

  return (
    <div className="bunker-level" onKeyDown={onKeyDown}>
      <p className="visually-hidden" role="status">
        {announce}
      </p>

      <div data-anchor="title" data-level={SHOP_LEVEL}>
        <h2 id={titleId} className="level-plaque">
          Le Comptoir <span className="level-plaque__depth">niveau −1</span>
        </h2>
      </div>

      <div data-anchor="detail" data-level={SHOP_LEVEL} data-slot={index}>
        <ProductDetailCard
          titleId={titleId}
          item={current}
          index={index}
          total={belt.length}
          onLike={onLike}
          onAddToCart={onAddToCart}
        />
      </div>

      {arrows.map(({ side, label, keys, path, disabled }) => (
        <div key={side} data-anchor="arrow" data-level={SHOP_LEVEL} data-side={side}>
          <button
            type="button"
            className="belt-arrow"
            aria-label={label}
            aria-keyshortcuts={keys}
            aria-disabled={disabled}
            onClick={() => !disabled && selectItem(index + side)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d={path} />
            </svg>
          </button>
        </div>
      ))}

      <div data-anchor="console" data-level={SHOP_LEVEL}>
        <button
          type="button"
          className="console-btn"
          aria-label="Ouvrir le catalogue complet"
          onClick={openCatalog}
          onMouseEnter={() => setTerminalFocus(true)}
          onMouseLeave={() => setTerminalFocus(false)}
          onFocus={() => setTerminalFocus(true)}
          onBlur={() => setTerminalFocus(false)}
        />
      </div>

      <button type="button" className="catalog-open-btn" onClick={openCatalog}>
        <i className="fa-solid fa-scroll" aria-hidden="true" /> Catalogue complet
      </button>

      <CatalogDialog
        dialogRef={dialogRef}
        items={items}
        message={message}
        onClose={closeCatalog}
        onLike={onLike}
        onAddToCart={onAddToCart}
      />
    </div>
  )
}

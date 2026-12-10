import { useLayoutEffect, useRef, useState } from 'react'
import { fetchPriceHistory, recordProductView } from '../../services/catalog'
import type { HistoryState } from './priceHistoryUtils'

export function useProductDialog(
  itemId: number | undefined,
  onPriceChange?: (itemId: number, price: number) => void,
) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [history, setHistory] = useState<HistoryState>({ status: 'loading', entries: [] })
  const priceChangeRef = useRef(onPriceChange)
  priceChangeRef.current = onPriceChange

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) {
      return
    }
    if (itemId === undefined) {
      if (dialog.open) {
        dialog.close()
      }
      return
    }
    if (!dialog.open) {
      dialog.showModal()
    }
    const controller = new AbortController()
    setHistory({ status: 'loading', entries: [] })
    recordProductView(itemId)
      .then((view) => priceChangeRef.current?.(itemId, view.prix))
      .catch(() => undefined)
      .then(() => fetchPriceHistory(itemId, controller.signal))
      .then((entries) => setHistory({ status: 'ready', entries }))
      .catch(() => {
        if (!controller.signal.aborted) {
          setHistory({ status: 'error', entries: [] })
        }
      })
    return () => controller.abort()
  }, [itemId])

  return { dialogRef, history }
}

import { useCallback, useEffect, useRef, useState } from 'react'
import { errorMessage, isAbortError } from '../services/http'

export type AsyncResult<T> = {
  data: T | null
  error: string | null
  loading: boolean
  reload: () => void
  setData: (updater: (previous: T | null) => T | null) => void
}

type AsyncState<T> = {
  data: T | null
  error: string | null
  settledFor: string | null
}

export function useAsync<T>(
  loader: (signal: AbortSignal) => Promise<T>,
  key: string,
): AsyncResult<T> {
  const [state, setState] = useState<AsyncState<T>>({ data: null, error: null, settledFor: null })
  const [version, setVersion] = useState(0)
  const loaderRef = useRef(loader)
  const requestId = `${key}#${version}`

  useEffect(() => {
    loaderRef.current = loader
  })

  useEffect(() => {
    const controller = new AbortController()
    loaderRef.current(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setState({ data, error: null, settledFor: requestId })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted || isAbortError(error)) return
        setState({ data: null, error: errorMessage(error), settledFor: requestId })
      })
    return () => controller.abort()
  }, [requestId])

  const reload = useCallback(() => setVersion((value) => value + 1), [])
  const setData = useCallback(
    (updater: (previous: T | null) => T | null) =>
      setState((previous) => ({ ...previous, data: updater(previous.data) })),
    [],
  )

  const loading = state.settledFor !== requestId
  return { data: state.data, error: state.error, loading, reload, setData }
}

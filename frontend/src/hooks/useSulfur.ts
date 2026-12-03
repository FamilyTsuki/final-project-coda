import { useContext } from 'react'
import { SulfurContext, type SulfurContextValue } from '../context/sulfurContext'

export function useSulfur(): SulfurContextValue {
  const context = useContext(SulfurContext)
  if (!context) throw new Error('useSulfur doit être utilisé dans <SulfurProvider>')
  return context
}

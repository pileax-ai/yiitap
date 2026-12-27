import { createContext, useContext, type ReactNode } from 'react'
import type { AiOptions } from '@yiitap/core'

/**
 * Editor level configuration shared with descendant components.
 *
 * This is the React counterpart of the values provided by `YiiEditor.vue`
 * through `provide('darkMode' | 'isEditable' | 'locale' | 'aiOptions')`.
 */
export interface YiitapContextValue {
  darkMode?: boolean
  isEditable?: boolean
  locale?: string
  aiOptions?: AiOptions
}

export const YiitapContext = createContext<YiitapContextValue>({})

export interface YiitapProviderProps {
  value: YiitapContextValue
  children?: ReactNode
}

export function YiitapProvider({ value, children }: YiitapProviderProps) {
  return (
    <YiitapContext.Provider value={value}>{children}</YiitapContext.Provider>
  )
}

export function useYiitapContext(): YiitapContextValue {
  return useContext(YiitapContext)
}

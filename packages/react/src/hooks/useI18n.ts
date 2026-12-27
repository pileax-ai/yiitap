import { useCallback, useContext, useMemo, useSyncExternalStore } from 'react'
import { getMessage } from '@yiitap/i18n'
import { YiitapContext } from '../context'

/**
 * Module level locale store.
 *
 * Mirrors the module level `locale` ref of the Vue implementation so that
 * standalone components (rendered outside of `<YiiEditor>`) and components
 * rendered inside an editor share the same behaviour.
 */
let currentLocale = 'en'
const listeners = new Set<() => void>()

function subscribeLocale(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getLocaleSnapshot() {
  return currentLocale
}

export const getLocale = () => currentLocale

export const setLocale = (inputLang: string) => {
  if (!inputLang || inputLang === currentLocale) return
  currentLocale = inputLang
  listeners.forEach((listener) => listener())
}

const messageCache = new Map<string, any>()

const getMessages = (locale: string) => {
  let message = messageCache.get(locale)
  if (!message) {
    message = getMessage(locale)
    messageCache.set(locale, message)
  }
  return message
}

export default function useI18n() {
  const context = useContext(YiitapContext)
  const storeLocale = useSyncExternalStore(
    subscribeLocale,
    getLocaleSnapshot,
    getLocaleSnapshot
  )

  // The editor's provider locale wins inside the editor, otherwise fall back
  // to the module level store.
  const locale = context.locale ?? storeLocale

  const message = useMemo(() => getMessages(locale), [locale])

  const languageName = message?.name || 'English'

  const tr = useCallback(
    (key: string) => {
      return key.split('.').reduce((o: any, i: string) => {
        if (o) return o[i]
        return undefined
      }, message)
    },
    [message]
  )

  return {
    languageName,
    locale,
    message,
    tr,
    setLocale,
  }
}

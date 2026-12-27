import { useContext } from 'react'
import { YiitapContext } from '../context'

export default function useTheme() {
  const context = useContext(YiitapContext)
  const darkMode = context.darkMode ?? false
  const theme = darkMode ? 'dark' : 'light'

  return {
    darkMode,
    theme,
  }
}

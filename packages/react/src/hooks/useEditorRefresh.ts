import { useEffect, useState } from 'react'
import type { Editor } from '@tiptap/core'

/**
 * Re-render the calling component whenever the editor state changes.
 *
 * This is the React counterpart of `@tiptap/vue-3`'s reactive `editor.state`:
 * in the Vue implementation any component that touches `editor.isActive()`,
 * `editor.state`, `editor.storage`, ... during render is automatically
 * re-rendered after a transaction (debounced by two animation frames).
 *
 * Components (especially node views rendered through portals) that read
 * editor state during render should call this hook so they stay up to date.
 *
 * @returns a transaction counter, useful as a `useMemo` dependency
 */
export default function useEditorRefresh(editor?: Editor | null): number {
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (!editor) return

    let raf1 = 0
    let raf2 = 0
    let pending = false

    const schedule = () => {
      if (pending) return
      pending = true

      const run = () => {
        pending = false
        setTick((value) => value + 1)
      }

      if (typeof requestAnimationFrame === 'undefined') {
        raf1 = setTimeout(run, 0) as unknown as number
        return
      }

      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(run)
      })
    }

    editor.on('transaction', schedule)
    editor.on('update', schedule)

    return () => {
      editor.off('transaction', schedule)
      editor.off('update', schedule)
      if (typeof cancelAnimationFrame !== 'undefined') {
        cancelAnimationFrame(raf1)
        cancelAnimationFrame(raf2)
      } else {
        clearTimeout(raf1)
        clearTimeout(raf2)
      }
    }
  }, [editor])

  return tick
}

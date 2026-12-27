import { useCallback, useRef, useState } from 'react'
import type { ReactNodeViewProps } from '@tiptap/react'

/**
 * Tracks whether the editor selection is inside the current node view.
 *
 * React counterpart of `hooks/useNodeView.ts` (Vue). Usage inside a node view:
 *
 * ```tsx
 * const { isFocused, bind, unbind, checkFocus } = useNodeView()
 * useEffect(() => {
 *   bind(props)
 *   return () => unbind()
 * }, [])
 * ```
 */
export default function useNodeView() {
  const nodeViewProps = useRef<ReactNodeViewProps | null>(null)
  const [isFocused, setIsFocused] = useState(false)

  const checkFocus = useCallback(() => {
    const props = nodeViewProps.current
    if (!props) return

    const { editor } = props
    if (!editor.isFocused) {
      setIsFocused(false)
      return
    }

    const { selection } = editor.state
    if (!selection) return

    const pos = props.getPos()
    if (typeof pos !== 'number') return

    const node = editor.state.doc.nodeAt(pos)
    if (!node) return

    const start = pos + 1
    const end = pos + node.nodeSize - 1

    setIsFocused(selection.$from.pos >= start && selection.$to.pos <= end)
  }, [])

  const bind = useCallback(
    (props: ReactNodeViewProps) => {
      nodeViewProps.current = props
      props.editor.on('selectionUpdate', checkFocus)
    },
    [checkFocus]
  )

  const unbind = useCallback(() => {
    nodeViewProps.current?.editor.off('selectionUpdate', checkFocus)
  }, [checkFocus])

  return {
    isFocused,

    bind,
    unbind,
    checkFocus,
  }
}

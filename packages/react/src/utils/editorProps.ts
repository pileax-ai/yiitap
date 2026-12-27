import { NodeSelection } from '@tiptap/pm/state'
import type { EditorProps } from '@tiptap/pm/view'
import { getNodeViewLayoutElement } from './nodeView'

/**
 * ProseMirror's default `scrollToSelection` scrolls a NodeSelection into view
 * using `domAfterPos(selection.from).getBoundingClientRect()`. React node views
 * are wrapped in a `.react-renderer` element which is styled with
 * `display: contents` (no layout box, zero rect), so scrolling would jump
 * toward the top-left of the page instead of the visible node view.
 *
 * Hand off to the rendered node view element when the default target has an
 * empty rect; all other selections keep ProseMirror's built-in behavior.
 */
export const handleNodeViewScrollToSelection: NonNullable<
  EditorProps['handleScrollToSelection']
> = (view) => {
  const { selection } = view.state
  if (!(selection instanceof NodeSelection)) return false

  const dom = view.nodeDOM(selection.from)
  if (!dom || dom.nodeType !== 1) return false

  const element = dom as HTMLElement
  const rect = element.getBoundingClientRect()
  if (rect.width !== 0 || rect.height !== 0) return false

  const target = getNodeViewLayoutElement(element)
  if (!target || target === element) return false

  target.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  return true
}

export const reactNodeViewEditorProps: EditorProps = {
  handleScrollToSelection: handleNodeViewScrollToSelection,
}

import { OBlockMenu } from '../OBlockMenu'
import { OMenubarBtn } from '../OMenubarBtn'
import { OTurnIntoMenu } from '../OTurnIntoMenu'
import useI18n from '../../../hooks/useI18n'
import useTiptap from '../../../hooks/useTiptap'
import { StyleBlocks } from '../../../constants/block'
import { cx } from '../../../utils'
import './DragNodeView.scss'

export interface DragNodeViewProps {
  editor?: any
  node?: any
  decorations?: any[]
  selected?: boolean
  extension?: any
  getPos?: () => number
  pos?: number
  updateAttributes?: (...args: any[]) => void
  deleteNode?: () => void
  view?: any
  innerDecorations?: any[]
  HTMLAttributes?: Record<string, any>
  onAction?: (item: Indexable) => void
  className?: string
  [key: string]: any
}

export function DragNodeView(props: DragNodeViewProps) {
  const { editor, node, getPos, onAction, className, ...rest } = props
  const { tr } = useI18n()
  const { onCommand, inferNodeType } = useTiptap()

  const view = 'main'
  const unliftBlocks = ['heading', 'codeBlock', 'paragraph']

  const nodeType = inferNodeType(node)

  const isStyleType = StyleBlocks.find((e) => e.value === nodeType)

  function isActive(item: Indexable) {
    return (
      item.value === nodeType &&
      editor?.isActive(nodeType, item.options)
    )
  }

  function handleAction(item: Indexable) {
    switch (item.value) {
      case 'copy':
      case 'delete':
      case 'duplicate':
        break
      default:
        runCommand(item)
        break
    }
    onAction?.(item)
  }

  function runCommand(item: Indexable) {
    const pos = typeof getPos === 'function' ? getPos() : 0
    if (
      item.value === nodeType &&
      unliftBlocks.indexOf(nodeType) < 0
    ) {
      editor?.isActive(nodeType)
      editor?.commands.lift(nodeType)
      return
    }

    const commands = editor?.commands
    const focus = editor?.chain().focus(pos + 1)
    onCommand(commands, focus, item.value, item.options)
    editor?.commands.focus()
  }

  const viewProps = { ...rest, editor, node, getPos }

  return (
    <section className={cx('o-drag-node-view', className)}>
      {view === 'main' ? (
        <section className="view-main">

          <OBlockMenu
            {...viewProps}
            colorful
            showGroup
            onAction={handleAction}
          />
        </section>
      ) : null}
    </section>
  )
}

DragNodeView.displayName = 'DragNodeView'

export default DragNodeView

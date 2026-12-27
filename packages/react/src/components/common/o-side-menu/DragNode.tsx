import { useEffect, useRef, useState, type DragEvent } from 'react'
import { OBtn } from '../../ui/OBtn'
import { OIcon } from '../../ui/OIcon'
import { OPopover, type OPopoverHandle } from '../../ui/OPopover'
import DragNodeView from './DragNodeView'
import useTiptap from '../../../hooks/useTiptap'
import { Blocks } from '../../../constants/block'
import { BrandColor } from '../../../constants/brand-color'
import { cx } from '../../../utils'
import './DragNode.scss'

export interface DragNodeProps {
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
  className?: string
  onDragstart?: (event: any) => void
  onDragend?: (event: any) => void
  [key: string]: any
}

export function DragNode(props: DragNodeProps) {
  const {
    editor,
    node,
    getPos,
    className,
    onDragstart,
    onDragend,
    ...rest
  } = props
  const { inferNodeType } = useTiptap()
  const popoverRef = useRef<OPopoverHandle>(null)
  const [selected, setSelected] = useState(false)
  const unliftBlocks = ['heading', 'codeBlock', 'paragraph']

  const nodeType = inferNodeType(node)

  const block: any = (() => {
    let type = nodeType
    if (type === 'heading') {
      return {
        icon: `format_h${node.attrs?.level || 1}`,
        color: BrandColor.blue,
      }
    } else if (type === 'toggleHead') {
      let level = 0
      const content = node?.content?.content
      if (content?.length > 0) {
        level = content[0].attrs.level
      }
      return {
        icon: `format_toggle_h${level}`,
        color: BrandColor.blue,
      }
    } else if (type === 'table-wrapper') {
      type = 'table'
    }
    return (
      Blocks.find((e) => e.value === type) ||
      Blocks.find((e) => e.keywords?.split(',').includes(type)) || {
        icon: 'title',
      }
    )
  })()

  function onDragStart(event: DragEvent<HTMLDivElement>) {
    onDragstart?.(event.nativeEvent)
  }

  function onDragEnd(event: DragEvent<HTMLDivElement>) {
    onDragend?.(event.nativeEvent)
  }

  function onAction(item: Indexable) {
    popoverRef.current?.setShow(false)
  }

  function onShow(value: boolean) {
    setSelected(value)

    if (value) {
      selectNode()
      editor?.commands.blur()
    } else {
      editor?.commands.focus()
    }
  }

  function selectNode() {
    let pos = typeof getPos === 'function' ? getPos() : 0
    if (!unliftBlocks.includes(nodeType)) {
      // pos += 1
    }
    editor?.commands.setNodeSelection(pos)
  }

  const position = typeof getPos === 'function' ? getPos() : undefined
  const prevPositionRef = useRef(position)
  useEffect(() => {
    if (prevPositionRef.current !== position) {
      prevPositionRef.current = position
      popoverRef.current?.setShow(false)
    }
  }, [position])

  const viewProps = { ...rest, editor, node, getPos }

  return (
    <OPopover
      ref={popoverRef}
      className={className}
      placement="left"
      contentClass="dropdown"
      triggerMode="click"
      offset={[0, 2]}
      onShowChange={onShow}
      trigger={
        <div
          className={cx('o-drag-btn', { selected })}
          contentEditable={false}
          draggable={true}
          data-drag-handle=""
          onDragStart={onDragStart}
          onDragEnd={onDragEnd}
        >
          <OBtn type="tertiary" className="o-node-btn">
            <OIcon name={block.icon} color={block.color} small />
            <OIcon name="drag_indicator" small />
          </OBtn>
        </div>
      }
    >
      <DragNodeView {...viewProps} onAction={onAction} />
    </OPopover>
  )
}

DragNode.displayName = 'DragNode'

export default DragNode

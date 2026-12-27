import { useRef, useState } from 'react'
import { OBtn } from '../../ui/OBtn'
import { OIcon } from '../../ui/OIcon'
import { OPopover, type OPopoverHandle } from '../../ui/OPopover'
import { OScrollArea } from '../OScrollArea'
import AddNodeView from './AddNodeView'
import { cx } from '../../../utils'
import './AddNode.scss'

export interface AddNodeProps {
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
  add?: string
  addMenuOptions?: Record<string, boolean> | null
  className?: string
  [key: string]: any
}

export function AddNode(props: AddNodeProps) {
  const { editor, node, getPos, add = 'menu', className, ...rest } = props
  const popoverRef = useRef<OPopoverHandle>(null)
  const [selected, setSelected] = useState(false)

  const isEmpty = node?.content?.size === 0

  function getPosValue() {
    return typeof getPos === 'function' ? getPos() : 0
  }

  const newPos = isEmpty
    ? getPosValue()
    : getPosValue() + (node?.nodeSize ?? 0)

  function onShow(value: boolean) {
    setSelected(value)

    if (!value) {
      // editor?.commands.focus()
    }
  }

  function onAdd() {
    if (add === 'menu') {
      popoverRef.current?.setShow(true)
    } else {
      addEmpty()
    }
  }

  function addEmpty() {
    const content = {
      type: 'paragraph',
      content: [
        {
          type: 'text',
          text: '/',
        },
      ],
    }

    const insertPos = isEmpty ? newPos + 1 : newPos
    const focusPosition = insertPos + 2

    requestAnimationFrame(() => {
      editor
        ?.chain()
        .insertContentAt(insertPos, content)
        .focus(focusPosition)
        .scrollIntoView()
        .run()
    })
  }

  function onAction() {
    popoverRef.current?.setShow(false)
    setSelected(false)
  }

  const viewProps = { ...rest, editor, node, getPos, add }

  return (
    <OPopover
      ref={popoverRef}
      className={className}
      placement="left"
      contentClass="dropdown"
      triggerMode="manual"
      offset={[0, 4]}
      onShowChange={onShow}
      trigger={
        <div className={cx('o-add-btn', { 'is-selected': selected })}>
          <OBtn
            type="tertiary"
            className="o-node-btn"
            onClick={() => onAdd()}
          >
            <OIcon name="add" small />
          </OBtn>
        </div>
      }
    >
      <OScrollArea>
        <AddNodeView {...viewProps} onAction={onAction} />
      </OScrollArea>
    </OPopover>
  )
}

AddNode.displayName = 'AddNode'

export default AddNode

import { Fragment, useRef, type CSSProperties } from 'react'
import useI18n from '../../hooks/useI18n'
import useTiptap from '../../hooks/useTiptap'
import useEditorRefresh from '../../hooks/useEditorRefresh'
import { cx } from '../../utils'
import { AllStyleBlocks } from '../../constants/block'
import { OIcon } from '../ui/OIcon'
import { OList } from '../ui/OList'
import { OListItem } from '../ui/OListItem'
import { OPopover, type OPopoverHandle } from '../ui/OPopover'
import './OTurnIntoMenu.scss'

export interface OTurnIntoMenuProps {
  editor?: any
  node?: any
  getPos?: (...args: any[]) => any
  updateAttributes?: (attrs: Record<string, any>) => void
  deleteNode?: () => void
  decorations?: any
  selected?: boolean
  extension?: any
  view?: any
  innerDecorations?: any
  HTMLAttributes?: any
  [key: string]: any
  colorful?: boolean
  showGroup?: boolean
  onAction?: (item: Indexable) => void
  className?: string
  style?: CSSProperties
}

export function OTurnIntoMenu({
  editor,
  node,
  showGroup = false,
  onAction: onActionProp,
  className,
  style,
}: OTurnIntoMenuProps) {
  const { tr } = useI18n()
  const { inferNodeType } = useTiptap()
  const popoverRef = useRef<OPopoverHandle>(null)

  useEditorRefresh(editor)

  const nodeType = inferNodeType(node)

  const nodeLabel = (() => {
    if (nodeType === 'toggleHead') {
      const head = node?.content?.content?.[0]
      const level = head?.attrs?.level
      if (level === 0) {
        return tr('editor.toggleList')
      }
    }

    return (
      tr(`label.${nodeType}`) ||
      tr(`editor.${nodeType}`) ||
      nodeType
    )
  })()

  function isActive(item: Indexable) {
    return (
      item.value === nodeType &&
      editor?.isActive(nodeType, item.options)
    )
  }

  function onAction(item: Indexable) {
    onActionProp?.({ ...item, value: item.turnIntoValue || item.value })
    popoverRef.current?.setShow(false)
  }

  return (
    <section className={className} style={style}>
      {showGroup ? <div className="group o-tips">{nodeLabel}</div> : null}
      <OPopover
        ref={popoverRef}
        offset={[0, 4]}
        placement="right"
        trigger={
          <OListItem
            className="item"
            prefix={<OIcon name="repeat" />}
            suffix={<OIcon name="navigate_next" className="o-tips" />}
          >
            {tr('label.turnInto')}
          </OListItem>
        }
      >
        <OList hoverable clickable style={{ minWidth: '200px' }}>
          {AllStyleBlocks.map((item, index) => (
            <Fragment key={index}>
              {item.group || item.subGroup ? (
                <div className="group o-tips">
                  {item.group ? tr(item.group) : null}
                  {item.subGroup ? tr(item.subGroup) : null}
                </div>
              ) : null}
              <OListItem
                className={cx('item', { 'is-active': isActive(item) })}
                onClick={() => onAction(item)}
                prefix={<OIcon name={item.icon} color={item.color} />}
              >
                {tr(item.label)}
              </OListItem>
            </Fragment>
          ))}
        </OList>
      </OPopover>
    </section>
  )
}

OTurnIntoMenu.displayName = 'OTurnIntoMenu'

export default OTurnIntoMenu

import { Fragment } from 'react'
import type { Editor } from '@tiptap/core'
import { OCalloutColorBoard } from '../OCalloutColorBoard'
import { ODivider } from '../../ui/ODivider'
import { OIcon } from '../../ui/OIcon'
import { OList } from '../../ui/OList'
import { OListItem } from '../../ui/OListItem'
import { OPopover } from '../../ui/OPopover'
import useI18n from '../../../hooks/useI18n'
import { BlockMenus } from '../../../constants/block'
import { cx } from '../../../utils'
import './DragNodeMenu.scss'

export interface DragNodeMenuProps {
  editor?: Editor
  node?: any
  pos?: number
  deleteNode?: () => void
  updateAttributes?: (attrs: any) => void
  colorful?: boolean
  showGroup?: boolean
  className?: string
  onAction?: (item: Indexable) => void
  [key: string]: any
}

export function DragNodeMenu({
  editor,
  node,
  pos = 0,
  deleteNode,
  updateAttributes,
  colorful = false,
  showGroup = false,
  className,
  onAction,
}: DragNodeMenuProps) {
  const { tr } = useI18n()

  const nodeType = node?.type?.name

  const commonActions = BlockMenus.filter(
    (e: BlockOption) => (e.filter?.indexOf('common') ?? -1) >= 0
  )
  let nodeActions = BlockMenus.filter(
    (e: BlockOption) =>
      (e.filter?.indexOf(nodeType as string) ?? -1) >= 0
  )
  const firstAction = nodeActions[0]
  if (firstAction) {
    nodeActions = [
      { ...firstAction, group: `editor.${nodeType}` },
      ...nodeActions.slice(1),
    ]
  }
  const actions = [...commonActions, ...nodeActions]

  function getComponent(item: Indexable) {
    switch (item.component) {
      case 'OCalloutColorBoard':
        return OCalloutColorBoard
      default:
        return null
    }
  }

  function onClick(item: Indexable) {
    switch (item.value) {
      case 'delete':
        deleteNode?.()
        break
      case 'duplicate':
        onDuplicate()
        break
    }
    onAction?.(item)
  }

  function onDuplicate() {
    const nodeSize = node?.nodeSize
    const newPos = pos + (nodeSize ?? 0)
    const json = JSON.parse(JSON.stringify(node))
    editor?.commands.insertContentAt(newPos, json)
  }

  function onSelect(item: Indexable, value: Indexable) {
    switch (value.name) {
      case 'backColor':
        updateAttributes?.({ background: value.value })
        break
      case 'foreColor':
        updateAttributes?.({ borderColor: value.value })
        break
    }
  }

  return (
    <OList className={cx('drag-node-menu', className)} hoverable clickable>
      {actions.length ? (
        actions.map((item, index) => {
          const Comp = getComponent(item)
          return (
            <Fragment key={index}>
              {item.group ? (
                <>
                  {index > 0 && <ODivider />}
                  {showGroup ? (
                    <div className="group o-tips">{tr(item.group)}</div>
                  ) : null}
                </>
              ) : null}
              {Comp ? (
                <OPopover
                  offset={[0, 16]}
                  placement="right"
                  trigger={
                    <OListItem
                      className="item"
                      prefix={
                        <OIcon
                          name={item.icon}
                          color={colorful ? item.color : ''}
                        />
                      }
                      suffix={
                        <OIcon name="navigate_next" className="o-tips" />
                      }
                    >
                      {tr(item.label)}
                    </OListItem>
                  }
                >
                  <Comp
                    onSelect={(value: Indexable) => onSelect(item, value)}
                  />
                </OPopover>
              ) : (
                <OListItem
                  className="item"
                  onClick={() => onClick(item)}
                  prefix={
                    <OIcon
                      name={item.icon}
                      color={colorful ? item.color : ''}
                    />
                  }
                  suffix={<div className="suffix o-tips">{item.tips}</div>}
                >
                  {tr(item.label)}
                </OListItem>
              )}
            </Fragment>
          )
        })
      ) : (
        <div className="item">No result</div>
      )}
    </OList>
  )
}

DragNodeMenu.displayName = 'DragNodeMenu'

export default DragNodeMenu

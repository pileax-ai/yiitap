import { Fragment, type ComponentType, type CSSProperties } from 'react'
import useI18n from '../../hooks/useI18n'
import useTiptap from '../../hooks/useTiptap'
import { convertShortcut } from '../../utils/convert'
import { cx } from '../../utils'
import { BlockMenus, AllStyleBlocks } from '../../constants/block'
import { ODivider } from '../ui/ODivider'
import { OIcon } from '../ui/OIcon'
import { OList } from '../ui/OList'
import { OListItem } from '../ui/OListItem'
import { OPopover } from '../ui/OPopover'
import { OCalloutColorBoard } from './OCalloutColorBoard'
import { OEmojiSelect } from './OEmojiSelect'
import { OTextColorBoard } from './OTextColorBoard'
import { OTurnIntoMenu } from './OTurnIntoMenu'
import './OBlockMenu.scss'

export interface OBlockMenuProps {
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

export function OBlockMenu(props: OBlockMenuProps) {
  const {
    editor,
    node,
    updateAttributes,
    colorful = false,
    showGroup = false,
    onAction: onActionProp,
    className,
    style,
    ...rest
  } = props

  const { tr } = useI18n()
  const { run, inferNodeType } = useTiptap()

  const menuProps = { ...rest, editor, node, updateAttributes, colorful, showGroup }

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

  const isStyleType =
    AllStyleBlocks.find((e) => e.value === nodeType) ||
    ['toggleHead'].includes(nodeType)

  const actions = (() => {
    // style actions
    const styleActions = isStyleType
      ? BlockMenus.filter((e) => (e.filter?.indexOf('style') ?? -1) >= 0)
      : []

    // node specific actions
    let nodeActions = BlockMenus.filter(
      (e) => (e.filter?.indexOf(nodeType) ?? -1) >= 0
    )
    nodeActions = nodeActions.concat(styleActions)
    if (!isStyleType && nodeActions.length > 0) {
      const firstAction = nodeActions[0]
      if (firstAction) {
        firstAction.group = nodeLabel
      }
    }

    // common actions
    const commonActions = BlockMenus.filter(
      (e) => (e.filter?.indexOf('common') ?? -1) >= 0
    )
    return [...nodeActions, ...commonActions]
  })()

  function getComponent(item: Indexable): ComponentType<any> | null {
    switch (item.component) {
      case 'OCalloutColorBoard':
        return OCalloutColorBoard
      case 'OEmojiSelect':
        return OEmojiSelect
      case 'OTextColorBoard':
        return OTextColorBoard
      default:
        return null
    }
  }

  function onClick(item: Indexable) {
    setTimeout(() => {
      onAction(item)
      onActionProp?.(item)
    }, 0)
  }

  function onAction(item: Indexable) {
    switch (item.value) {
      case 'copy':
        onCopy()
        break
      case 'delete':
        onDelete()
        break
      case 'duplicate':
        onDuplicate()
        break
      default:
        onActionProp?.(item)
        break
    }
  }

  function onCopy() {
    run(editor, 'copySelected')
  }

  function onDelete() {
    run(editor, 'deleteSelected')
  }

  function onDuplicate() {
    run(editor, 'duplicateSelected')
  }

  function onSelect(item: Indexable, options: Indexable) {
    switch (options.name) {
      case 'backColor':
        updateAttributes?.({ backColor: options.value })
        break
      case 'foreColor':
        updateAttributes?.({ borderColor: options.value })
        break
      case 'color':
        run(editor, options.name, { color: options.value })
        break
      case 'backgroundColor':
        run(editor, options.name, { color: options.value })
        break
    }

    switch (item.value) {
      case 'callout_emoji':
        updateAttributes?.({ icon: options.emoji })
        break
    }
  }

  return (
    <OList
      className={cx('o-block-menu', className)}
      style={style}
      hoverable
      clickable
    >
      {isStyleType ? (
        <OTurnIntoMenu {...menuProps} onAction={onAction} />
      ) : null}
      {actions.length ? (
        actions.map((item, index) => {
          const Component = getComponent(item)
          return (
            <Fragment key={index}>
              {item.group ? (
                <>
                  {index > 0 || isStyleType ? <ODivider /> : null}
                  {showGroup ? (
                    <div className="group o-tips">
                      {tr(item.group) || item.group}
                    </div>
                  ) : null}
                </>
              ) : null}

              {Component ? (
                <OPopover
                  offset={[0, 4]}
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
                  <Component
                    onSelect={(options: Indexable) => onSelect(item, options)}
                  />
                </OPopover>
              ) : (
                <OListItem
                  className="item"
                  onClick={(event) => {
                    event.stopPropagation()
                    onClick(item)
                  }}
                  prefix={
                    <OIcon
                      name={item.icon}
                      color={colorful ? item.color : ''}
                    />
                  }
                  suffix={
                    <div className="suffix o-tips">
                      {convertShortcut(item.tips)}
                    </div>
                  }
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

OBlockMenu.displayName = 'OBlockMenu'

export default OBlockMenu

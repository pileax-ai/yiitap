import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import { NodeViewContent, NodeViewWrapper, type ReactNodeViewProps } from '@tiptap/react'
import { emojiGroups } from '@yiitap/util-emoji'
import { OBtn } from '../../components/ui/OBtn'
import { OPopover, type OPopoverHandle } from '../../components/ui/OPopover'
import { OContextMenu } from '../../components/common/OContextMenu'
import { OEmojiSelect } from '../../components/common/OEmojiSelect'
import { OBlockMenu } from '../../components/common/OBlockMenu'
import useI18n from '../../hooks/useI18n'
import useTheme from '../../hooks/useTheme'
import useTiptap from '../../hooks/useTiptap'
import useEditorRefresh from '../../hooks/useEditorRefresh'
import { cx } from '../../utils'
import './view.scss'

export function View(props: ReactNodeViewProps) {
  const { editor, node, getPos, updateAttributes } = props
  useEditorRefresh(editor)

  const { tr } = useI18n()
  const { theme } = useTheme()
  const { isEditable } = useTiptap()
  const [showContextMenu, setShowContextMenu] = useState(false)
  const [showPopover, setShowPopover] = useState(false)
  const [mouseEvent, setMouseEvent] = useState<any>({})
  const iconPopoverRef = useRef<OPopoverHandle>(null)

  const isFocused = (() => {
    const { selection } = editor.view.state
    const pos = selection.from
    const nodeFrom = getPos()
    const nodeTo = nodeFrom + node.nodeSize
    return pos >= nodeFrom && pos <= nodeTo
  })()

  const backColor = node.attrs.backColor
  const backColorDark = node.attrs.backColorDark
  const borderColor = node.attrs.borderColor
  const borderColorDark = node.attrs.borderColorDark
  const icon = node.attrs.icon

  const backColorTheme = theme === 'dark' ? backColorDark : backColor
  const borderColorTheme = theme === 'dark' ? borderColorDark : borderColor

  function onAction(action: Indexable) {
    setShowContextMenu(false)
    switch (action.value) {
      case 'palette':
        onShowPopover(true)
        break
    }
  }

  function onContextMenu(e: MouseEvent) {
    setShowContextMenu(true)
    setMouseEvent(e)
  }

  function onShowPopover(value: boolean) {
    setShowPopover(value)
  }

  function onRemoveIcon() {
    updateAttributes({ icon: '' })
    iconPopoverRef.current?.setShow(false)
  }

  function onSelect(command: string, value: any) {
    switch (command) {
      case 'backColor':
        updateAttributes({ backColor: value })
        break
      case 'foreColor':
        updateAttributes({ borderColor: value })
        break
      case 'icon':
        // setIcon(value.emoji)
        updateAttributes({ icon: value.emoji })
        iconPopoverRef.current?.setShow(false)
        break
    }
  }

  useEffect(() => {
    onShowPopover(isFocused)
  }, [isFocused])

  return (
    <NodeViewWrapper
      className={cx('o-node-view', 'o-callout-view')}
      data-id={node?.attrs?.id}
      style={
        {
          '--callout-border-color': borderColorTheme,
          '--callout-back-color': backColorTheme,
        } as CSSProperties
      }
      onContextMenu={(e) => {
        e.preventDefault()
        onContextMenu(e)
      }}
    >
      <div className="callout-container">
        <OPopover
          ref={iconPopoverRef}
          contentClass="o-callout-popover"
          placement="bottom-start"
          triggerMode="click"
          offset={[0, 0]}
          disable={!isEditable}
          trigger={
            icon ? <div className="callout-icon">{icon}</div> : undefined
          }
        >
          <section className="callout-emoji">
            <div className="toolbar">
              <div>{tr('editor.emoji')}</div>
              <div>
                <OBtn onClick={() => onRemoveIcon()}>
                  {tr('label.remove')}
                </OBtn>
              </div>
            </div>
            <OEmojiSelect
              items={emojiGroups}
              onSelect={(value) => onSelect('icon', value)}
              enableSearch
            />
          </section>
        </OPopover>

        <div className="callout-content">
          <NodeViewContent />
        </div>

        {isEditable && (
          <OContextMenu
            show={showContextMenu}
            onShowChange={setShowContextMenu}
            event={mouseEvent}
          >
            <OBlockMenu {...props} onAction={onAction} />
          </OContextMenu>
        )}
      </div>
    </NodeViewWrapper>
  )
}

View.displayName = 'OCalloutView'

export default View

import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { NodeViewWrapper, type ReactNodeViewProps } from '@tiptap/react'
import { OBlockMenu } from '../../components/common/OBlockMenu'
import { OBlockPlaceholder } from '../../components/common/OBlockPlaceholder'
import { OBlockPopover } from '../../components/common/OBlockPopover'
import { OBlockToolbar } from '../../components/common/OBlockToolbar'
import { OContextMenu } from '../../components/common/OContextMenu'
import { OMediaInput } from '../../components/common/OMediaInput'
import { OMenubarBtn } from '../../components/common/OMenubarBtn'
import type { OInputHandle } from '../../components/ui/OInput'
import useI18n from '../../hooks/useI18n'
import useTiptap from '../../hooks/useTiptap'
import useEditorRefresh from '../../hooks/useEditorRefresh'
import { cx } from '../../utils'
import './view.scss'

const INIT_SRC = '//init.mp3'

export function View(props: ReactNodeViewProps) {
  const { editor, node, updateAttributes } = props
  useEditorRefresh(editor)

  const { tr } = useI18n()
  const { isEditable } = useTiptap()
  const [showContextMenu, setShowContextMenu] = useState(false)
  const [mouseEvent, setMouseEvent] = useState<any>({})
  const captionInputRef = useRef<OInputHandle>(null)
  const [showCaptionInput, setShowCaptionInput] = useState(false)
  const [showPopover, setShowPopover] = useState(false)
  const [toolbarShown, setToolbarShown] = useState(false)

  const caption = node.attrs.caption
  const src = node.attrs.src

  function setCaption(value: string) {
    updateAttributes({ caption: value })
  }

  function setSrc(value: string) {
    updateAttributes({ src: value })
  }

  function onAction(action: Indexable) {
    setShowContextMenu(false)
    switch (action.value) {
      case 'replace':
        onShowPopover(true)
        break
      case 'show':
        setToolbarShown(action.show)
        break
    }
  }

  function onCaption() {
    setShowCaptionInput(true)
    setTimeout(() => {
      captionInputRef.current?.focus()
    }, 0)
  }

  function onCaptionInputBlur() {
    setShowCaptionInput(false)
  }

  function onClick() {
    if (src === INIT_SRC) {
      onShowPopover(true)
    }
  }

  function onContextMenu(e: MouseEvent) {
    setShowContextMenu(true)
    setMouseEvent(e)
  }

  function onInput(value: string) {
    setSrc(value)
    onShowPopover(false)
  }

  function onShowPopover(value: boolean) {
    setShowPopover(value)
  }

  useEffect(() => {
    onShowPopover(src === INIT_SRC)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <NodeViewWrapper
      className={cx('o-node-view', 'o-audio-view has-toolbar', {
        'show-toolbar': toolbarShown,
        readonly: !editor?.isEditable,
        init: src === INIT_SRC,
      })}
      data-id={node?.attrs?.id}
      as="div"
      onContextMenu={(e) => {
        e.preventDefault()
        onContextMenu(e)
      }}
      onClick={() => onClick()}
    >
      <OBlockPopover
        show={showPopover}
        onShowChange={setShowPopover}
        placement={src === INIT_SRC ? 'bottom' : 'top'}
        trigger={
          src === INIT_SRC ? (
            <OBlockPlaceholder
              icon="graphic_eq"
              placeholder={tr('label.audioAdd')}
            />
          ) : (
            <div className="audio-container">
              {isEditable && (
                <OBlockToolbar {...props} onAction={onAction}>
                </OBlockToolbar>
              )}
              <audio {...node.attrs} draggable="true" data-drag-handle controls>
                <source {...node.attrs} />
              </audio>
            </div>
          )
        }
        popoverContent={
          <OMediaInput
            val={src === INIT_SRC ? '' : src}
            type="audio"
            onInput={onInput}
          />
        }
      />

      <OContextMenu
        show={showContextMenu}
        onShowChange={setShowContextMenu}
        event={mouseEvent}
      >
        <OBlockMenu {...props} onAction={onAction} />
      </OContextMenu>
    </NodeViewWrapper>
  )
}

View.displayName = 'OAudioView'

export default View

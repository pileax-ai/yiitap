import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { NodeViewWrapper, type ReactNodeViewProps } from '@tiptap/react'
import { OBlockMenu } from '../../components/common/OBlockMenu'
import { OBlockPlaceholder } from '../../components/common/OBlockPlaceholder'
import { OBlockPopover } from '../../components/common/OBlockPopover'
import { OBlockToolbar } from '../../components/common/OBlockToolbar'
import { OContextMenu } from '../../components/common/OContextMenu'
import { OMediaForm } from '../../components/common/o-media-form'
import { OMenubarBtn } from '../../components/common/OMenubarBtn'
import { OInput, type OInputHandle } from '../../components/ui/OInput'
import useI18n from '../../hooks/useI18n'
import useTiptap from '../../hooks/useTiptap'
import useEditorRefresh from '../../hooks/useEditorRefresh'
import { cx } from '@yiitap/shared'
import './view.scss'

export function View(props: ReactNodeViewProps) {
  const { editor, node, updateAttributes } = props
  useEditorRefresh(editor)

  const onUpload = (editor.storage as any).uploadManager?.onUpload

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
    if (src === 'init') {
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
    onShowPopover(src === 'init')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <NodeViewWrapper
      className={cx('o-node-view', 'o-video-view has-toolbar', {
        'show-toolbar': toolbarShown,
        readonly: !editor?.isEditable,
        init: src === 'init',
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
        placement={src === 'init' ? 'bottom' : 'top'}
        trigger={
          src === 'init' ? (
            <OBlockPlaceholder
              icon="videocam"
              placeholder={tr('label.videoAdd')}
            />
          ) : (
            <div className="video-container">
              <div className="video-cover"></div>
              {isEditable && (
                <OBlockToolbar {...props} onAction={onAction}>
                  <OMenubarBtn
                    icon="subtitles"
                    tooltip={tr('label.caption')}
                    onClick={() => onCaption()}
                  />
                </OBlockToolbar>
              )}
              <video {...node.attrs} draggable="true" data-drag-handle controls>
                <source {...node.attrs} />
              </video>
              <div className="caption" onClick={() => onCaption()}>
                {editor?.isEditable && showCaptionInput ? (
                  <OInput
                    ref={captionInputRef}
                    className="caption-input"
                    value={caption}
                    onChange={setCaption}
                    type="text"
                    placeholder="Input caption"
                    onBlur={() => onCaptionInputBlur()}
                  />
                ) : (
                  <span>{caption}</span>
                )}
              </div>
            </div>
          )
        }
        popoverContent={
          <OMediaForm
            val={src === 'init' ? '' : src}
            type="video"
            onUpload={onUpload}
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

View.displayName = 'OVideoView'

export default View

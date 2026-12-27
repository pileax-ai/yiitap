import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
} from 'react'
import { NodeViewWrapper, type ReactNodeViewProps } from '@tiptap/react'
import { OAlignDropdown } from '../../components/buttons/OAlignDropdown'
import { OLinkBtn } from '../../components/buttons/OLinkBtn'
import { OBlockMenu } from '../../components/common/OBlockMenu'
import { OBlockPlaceholder } from '../../components/common/OBlockPlaceholder'
import { OBlockPopover } from '../../components/common/OBlockPopover'
import { OBlockToolbar } from '../../components/common/OBlockToolbar'
import { OContextMenu } from '../../components/common/OContextMenu'
import { OMediaForm } from '../../components/common/o-media-form'
import { OMenubarBtn } from '../../components/common/OMenubarBtn'
import { OImageViewer } from '../../components/ui/OImageViewer'
import { OInput, type OInputHandle } from '../../components/ui/OInput'
import useCommon from '../../hooks/useCommon'
import useI18n from '../../hooks/useI18n'
import useTiptap from '../../hooks/useTiptap'
import useEditorRefresh from '../../hooks/useEditorRefresh'
import { cx } from '../../utils'
import './view.scss'

interface ImageViewState {
  isResizing: boolean
  resizeDirection: string
  originalWidth: number
  originalHeight: number
  originalClientX: number
  originalClientY: number
  currentWidth: number
  currentHeight: number
  currentContainerHeight: number
  naturalWidth: number
  naturalHeight: number
  containerMaxWidth: number
  containerMaxHeight: number
  containerHeight: number
  maxWidth: number
  maxHeight: number
  isMax: boolean
  dragEnabled: boolean
  isDragging: boolean
  imagePositionY: number
  dragStartY: number
  dragStartPositionY: number
  showPositionControls: boolean
}

function computeCanDrag(s: ImageViewState) {
  return (
    s.dragEnabled &&
    s.isMax &&
    s.currentContainerHeight < s.currentHeight
  )
}

function computeMinPositionY(s: ImageViewState) {
  if (!s.currentHeight || !s.currentContainerHeight) return 0
  return Math.min(0, s.currentContainerHeight - s.currentHeight)
}

export function View(props: ReactNodeViewProps) {
  const { editor, node, getPos, updateAttributes } = props
  useEditorRefresh(editor)

  const onUpload = (editor.storage as any).uploadManager?.onUpload
  const { tr } = useI18n()
  const { downloadImage } = useCommon()
  const { isEditable, getEditorImages } = useTiptap()
  const [showContextMenu, setShowContextMenu] = useState(false)
  const [showPopover, setShowPopover] = useState(false)
  const [toolbarShown, setToolbarShown] = useState(false)
  const [mouseEvent, setMouseEvent] = useState<any>({})
  const captionInputRef = useRef<OInputHandle>(null)
  const [showCaptionInput, setShowCaptionInput] = useState(false)
  const [showImageViewer, setShowImageViewer] = useState(false)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [images, setImages] = useState<EditorImage[]>([])

  // Resize
  const imageViewRef = useRef<HTMLDivElement | null>(null)
  const imageContainerRef = useRef<HTMLDivElement | null>(null)
  const imageWrapperRef = useRef<HTMLDivElement | null>(null)
  const imageElementRef = useRef<HTMLImageElement | null>(null)

  const createInitialState = (): ImageViewState => ({
    isResizing: false,
    resizeDirection: '', // 'left', 'right', 'center'
    originalWidth: 0,
    originalHeight: 0,
    originalClientX: 0,
    originalClientY: 0,
    currentWidth: node.attrs.width || 0,
    currentHeight: node.attrs.height || 0,
    currentContainerHeight: 0,
    naturalWidth: 0,
    naturalHeight: 0,
    containerMaxWidth: 1200,
    containerMaxHeight: 0,
    containerHeight: 0,
    maxWidth: 800,
    maxHeight: 400,
    isMax: false,
    // Drag to move
    dragEnabled: true,
    isDragging: false,
    imagePositionY: node.attrs.positionY || 0,
    dragStartY: 0,
    dragStartPositionY: 0,
    showPositionControls: false,
  })

  const [state, setState] = useState<ImageViewState>(() =>
    createInitialState()
  )
  const sRef = useRef<ImageViewState | null>(null)
  if (!sRef.current) {
    sRef.current = createInitialState()
  }
  const cleanupRef = useRef<(() => void) | null>(null)

  function commit() {
    setState({ ...(sRef.current as ImageViewState) })
  }

  const attrs = node.attrs
  const src = node.attrs.src
  const caption = node.attrs.title

  function setSrc(value: string) {
    updateAttributes({ src: value })
  }

  function setCaption(value: string) {
    updateAttributes({ title: value })
  }

  function onCaption() {
    setShowCaptionInput(true)
    setTimeout(() => {
      captionInputRef.current?.focus()
    }, 0)
  }

  function onDownload() {
    downloadImage(node.attrs.src)
  }

  function onPreview() {
    const nextImages = getEditorImages(editor)
    setImages(nextImages)
    setCurrentImageIndex(
      nextImages.findIndex((e) => e.pos === getPos()) || 0
    )
    setShowImageViewer(true)
  }

  function onCaptionInputBlur() {
    setShowCaptionInput(false)
  }

  function onClick() {
    if (src === 'init') {
      onShowPopover(true)
    }
  }

  function onContextMenu(e: ReactMouseEvent) {
    setShowContextMenu(true)
    setMouseEvent(e)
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

  function onInput(value: string) {
    setSrc(value)
    onShowPopover(false)
  }

  function onShowPopover(value: boolean) {
    setShowPopover(value)
  }

  // ------------------------------------------------------------
  // Resize
  // ------------------------------------------------------------
  function getResizeCursor() {
    switch ((sRef.current as ImageViewState).resizeDirection) {
      case 'left':
        return 'ew-resize'
      case 'right':
        return 'ew-resize'
      case 'bottom':
        return 'ns-resize'
      default:
        return 'default'
    }
  }

  // Init size when image loaded
  function onImageLoad() {
    const imageElement = imageElementRef.current
    if (imageElement) {
      const s = sRef.current as ImageViewState
      s.naturalWidth = imageElement.naturalWidth
      s.naturalHeight = imageElement.naturalHeight

      // Skip tiptap's extra `.react-renderer` wrapper so the measured
      // parent matches the Vue DOM (where the node view root is direct child).
      let parent = imageViewRef.current?.parentElement ?? null
      if (parent?.classList.contains('react-renderer')) {
        parent = parent.parentElement
      }
      s.maxWidth = parent?.getBoundingClientRect().width ?? 0
      s.containerMaxWidth =
        document.querySelector('.layout')?.getBoundingClientRect().width ?? 1200

      // Set max width and height
      const aspectRatio = s.naturalWidth / s.naturalHeight
      s.maxWidth = Math.min(s.maxWidth, 800)
      s.maxHeight = s.maxWidth / aspectRatio

      // Use natural size if no size found
      if (!s.currentWidth || !s.currentHeight) {
        s.isMax = s.naturalWidth > s.maxWidth
        if (s.isMax) {
          s.currentWidth = s.maxWidth
          s.currentHeight =
            (s.maxWidth / s.naturalWidth) * s.naturalHeight
        } else {
          s.currentWidth = s.naturalWidth
          s.currentHeight = s.naturalHeight
        }
        updateImageSize()
      } else {
        s.isMax = s.currentWidth > s.maxWidth
      }

      // container
      if (s.containerHeight > 0) {
        s.currentContainerHeight = s.containerHeight
      } else {
        s.currentContainerHeight = s.currentHeight
        s.containerHeight = s.currentHeight
      }

      s.containerMaxHeight = s.currentHeight
      checkPositionControls()
      commit()
    }
  }

  /**
   * Resize start
   * @param event Mouse event
   * @param direction Move direction
   * - left | right: change width and height
   * - bottom: change height only
   */
  function onResizeStart(
    event: ReactMouseEvent,
    direction: 'left' | 'right' | 'bottom'
  ) {
    const s = sRef.current as ImageViewState
    s.isResizing = true
    s.resizeDirection = direction
    s.originalClientX = event.clientX
    s.originalClientY = event.clientY
    s.originalWidth = s.currentWidth
    s.originalHeight = s.currentHeight

    document.addEventListener('mousemove', onResizeMove)
    document.addEventListener('mouseup', onResizeEnd)
    cleanupRef.current = () => {
      document.removeEventListener('mousemove', onResizeMove)
      document.removeEventListener('mouseup', onResizeEnd)
    }
    commit()
  }

  function onResizeMove(e: MouseEvent) {
    const s = sRef.current as ImageViewState
    if (!s.isResizing) return

    const deltaX = e.clientX - s.originalClientX
    const deltaY = e.clientY - s.originalClientY
    const aspectRatio = s.naturalWidth / s.naturalHeight

    let newWidth = s.originalWidth
    let conHeight = s.containerHeight

    switch (s.resizeDirection) {
      case 'left':
        // Left handle: Drag left to increase width, drag right to decrease width
        newWidth = s.originalWidth - deltaX
        break

      case 'right':
        // Right handle: Drag right to increase width, drag left to decrease width
        newWidth = s.originalWidth + deltaX
        break

      case 'bottom':
        // Bottom: Drag up to decrease debug height, drag down to increase debug height
        conHeight = s.containerHeight + deltaY
        break
    }

    // Calculate the height and preserve the aspect ratio
    const newHeight = newWidth / aspectRatio
    s.currentWidth = Math.round(newWidth)
    s.currentHeight = Math.round(newHeight)

    // Set container height
    s.isMax = newWidth > s.maxWidth
    if (s.isMax) {
      s.currentContainerHeight = conHeight
      s.containerMaxHeight = s.currentHeight
    } else {
      s.currentContainerHeight = s.currentHeight
      resetImagePosition()
    }
    commit()
  }

  function onResizeEnd() {
    const s = sRef.current as ImageViewState
    s.isResizing = false
    s.resizeDirection = ''
    document.removeEventListener('mousemove', onResizeMove)
    document.removeEventListener('mouseup', onResizeEnd)
    cleanupRef.current = null

    // Apply update
    s.containerHeight = s.currentContainerHeight
    updateImageSize()
    commit()
  }

  function updateImageSize() {
    const s = sRef.current as ImageViewState
    updateAttributes({
      width: s.currentWidth,
      height: s.currentHeight,
      containerHeight: s.containerHeight,
    })
  }

  // ------------------------------------------------------------
  // Drag to move
  // ------------------------------------------------------------
  function onToggleDrag() {
    const s = sRef.current as ImageViewState
    s.dragEnabled = !s.dragEnabled
    commit()
  }

  function checkPositionControls() {
    const s = sRef.current as ImageViewState
    if (s.isMax && s.currentContainerHeight < s.currentHeight) {
      s.showPositionControls = true
    } else {
      s.showPositionControls = false
    }
  }

  function resetImagePosition() {
    const s = sRef.current as ImageViewState
    if (s.imagePositionY !== 0) {
      s.imagePositionY = 0
      updateImagePosition()
    }
  }

  function onContainerMouseDown(event: ReactMouseEvent<HTMLDivElement>) {
    const s = sRef.current as ImageViewState
    if (
      !computeCanDrag(s) ||
      !s.showPositionControls ||
      s.isResizing
    ) {
      return
    }

    const target = event.target as HTMLElement
    if (target.closest('.block-resizer')) return

    event.preventDefault()
    event.stopPropagation()

    s.isDragging = true
    s.dragStartY = event.clientY
    s.dragStartPositionY = s.imagePositionY

    document.addEventListener('mousemove', onContainerMouseMove)
    document.addEventListener('mouseup', onContainerMouseUp)
    cleanupRef.current = () => {
      document.removeEventListener('mousemove', onContainerMouseMove)
      document.removeEventListener('mouseup', onContainerMouseUp)
    }
    document.body.style.userSelect = 'none'
    document.body.style.cursor = 'grabbing'
    commit()
  }

  function onContainerMouseMove(event: MouseEvent) {
    const s = sRef.current as ImageViewState
    if (!s.isDragging) return

    const deltaY = event.clientY - s.dragStartY
    let newPosition = s.dragStartPositionY + deltaY

    newPosition = Math.max(
      computeMinPositionY(s),
      Math.min(0, newPosition)
    )
    s.imagePositionY = newPosition
    commit()
  }

  function onContainerMouseUp() {
    const s = sRef.current as ImageViewState
    s.isDragging = false
    document.removeEventListener('mousemove', onContainerMouseMove)
    document.removeEventListener('mouseup', onContainerMouseUp)
    cleanupRef.current = null

    document.body.style.userSelect = ''
    document.body.style.cursor = ''

    updateImagePosition()
    commit()
  }

  function updateImagePosition() {
    const s = sRef.current as ImageViewState
    updateAttributes({
      positionY: s.imagePositionY,
    })
  }

  const prevHeightRef = useRef(node.attrs.height)
  useEffect(() => {
    const newHeight = node.attrs.height
    if (prevHeightRef.current !== newHeight) {
      prevHeightRef.current = newHeight
      if (newHeight) {
        const s = sRef.current as ImageViewState
        s.currentHeight = newHeight
        commit()
      }
    }
  }, [node.attrs.height])

  const prevContainerHeightRef = useRef(node.attrs.containerHeight)
  useEffect(() => {
    const newContainerHeight = node.attrs.containerHeight
    if (prevContainerHeightRef.current !== newContainerHeight) {
      prevContainerHeightRef.current = newContainerHeight
      if (newContainerHeight) {
        const s = sRef.current as ImageViewState
        s.containerHeight = newContainerHeight
        s.currentContainerHeight = newContainerHeight
        checkPositionControls()
        commit()
      }
    }
  }, [node.attrs.containerHeight])

  const prevPositionYRef = useRef(node.attrs.positionY)
  useEffect(() => {
    const newPositionY = node.attrs.positionY
    if (prevPositionYRef.current !== newPositionY) {
      prevPositionYRef.current = newPositionY
      if (newPositionY !== undefined) {
        const s = sRef.current as ImageViewState
        s.imagePositionY = newPositionY
        commit()
      }
    }
  }, [node.attrs.positionY])

  useEffect(() => {
    onShowPopover(src === 'init')

    // Init size
    const initAttrs = props.node.attrs
    const s = sRef.current as ImageViewState
    if (initAttrs.width) {
      s.currentWidth = initAttrs.width
    }
    if (initAttrs.height) {
      s.currentHeight = initAttrs.height
    }
    if (initAttrs.containerHeight) {
      s.containerHeight = initAttrs.containerHeight
    }
    commit()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    return () => {
      if (cleanupRef.current) {
        cleanupRef.current()
        cleanupRef.current = null
        document.body.style.userSelect = ''
        document.body.style.cursor = ''
      }
    }
  }, [])

  const {
    isResizing,
    currentWidth,
    currentHeight,
    currentContainerHeight,
    containerMaxWidth,
    containerMaxHeight,
    isMax,
    isDragging,
    imagePositionY,
    showPositionControls,
  } = state

  const canDrag = computeCanDrag(state)

  const containerStyle: CSSProperties = {
    width: `${currentWidth}px`,
    maxWidth: `${containerMaxWidth}px`,
    height: `${currentContainerHeight}px`,
    maxHeight: isMax ? `${containerMaxHeight}px` : 'auto',
    cursor: isResizing ? getResizeCursor() : 'default',
  }

  const wrapperStyle: CSSProperties = {
    transform: `translateY(${imagePositionY}px)`,
    cursor: canDrag ? 'grab' : 'default',
    transition: isDragging ? 'none' : 'transform 0.2s ease',
  }

  return (
    <NodeViewWrapper
      ref={imageViewRef}
      className={cx('o-node-view', 'o-image-view has-toolbar', {
        'show-toolbar': toolbarShown,
        max: isMax,
        'with-caption': attrs.alt,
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
        showArrow
        trigger={
          src === 'init' ? (
            <OBlockPlaceholder
              icon="image"
              placeholder={tr('label.imageAdd')}
            />
          ) : (
            <div className="image-panel">
              <OBlockToolbar {...props} onAction={onAction}>
                {isEditable && (
                  <>
                    {showPositionControls && (
                      <OMenubarBtn
                        icon={canDrag ? 'arrow_expand' : 'close'}
                        iconClass={canDrag ? 'rotate-315' : ''}
                        contentClass="with-label"
                        tooltip={tr('image.repositionTips')}
                        onClick={(e) => {
                          e.stopPropagation()
                          onToggleDrag()
                        }}
                      >
                        <span className="label">
                          {' '}
                          {tr('image.reposition')}{' '}
                        </span>
                      </OMenubarBtn>
                    )}
                    <OMenubarBtn
                      icon="subtitles"
                      tooltip={tr('label.caption')}
                      onClick={(e) => {
                        e.stopPropagation()
                        onCaption()
                      }}
                    />
                    <OLinkBtn editor={editor} />
                    <OAlignDropdown editor={editor} placement="bottom-end" />
                  </>
                )}

                <OMenubarBtn
                  icon="download"
                  tooltip={tr('label.download')}
                  onClick={() => onDownload()}
                />
                <OMenubarBtn
                  icon="zoom_in"
                  tooltip={tr('image.zoom')}
                  onClick={() => onPreview()}
                />
              </OBlockToolbar>
              <div
                ref={imageContainerRef}
                className="image-container"
                style={containerStyle}
                onMouseDown={onContainerMouseDown}
              >
                {/* Image */}
                <div
                  ref={imageWrapperRef}
                  className="image-wrapper"
                  style={wrapperStyle}
                >
                  <img
                    ref={imageElementRef}
                    {...attrs}
                    draggable="true"
                    data-drag-handle
                    onLoad={onImageLoad}
                  />
                </div>

                {isEditable && (
                  <>
                    {/* Resizer */}
                    <div
                      className="block-resizer left"
                      onMouseDown={(e) => {
                        e.stopPropagation()
                        e.preventDefault()
                        onResizeStart(e, 'left')
                      }}
                    >
                      <div className="block-resizer-indicator"></div>
                    </div>
                    <div
                      className="block-resizer right"
                      onMouseDown={(e) => {
                        e.stopPropagation()
                        e.preventDefault()
                        onResizeStart(e, 'right')
                      }}
                    >
                      <div className="block-resizer-indicator"></div>
                    </div>
                    {isMax && (
                      <div
                        className="block-resizer bottom"
                        onMouseDown={(e) => {
                          e.stopPropagation()
                          e.preventDefault()
                          onResizeStart(e, 'bottom')
                        }}
                      >
                        <div className="block-resizer-indicator"></div>
                      </div>
                    )}

                    {/* Overlay */}
                    {isResizing && (
                      <div className="resize-overlay">
                        <div className="resize-guide">
                          <div className="size-display">
                            {currentWidth} × {currentContainerHeight}
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Caption */}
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
            type="image"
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

      <OImageViewer
        show={showImageViewer}
        onShowChange={setShowImageViewer}
        images={images}
        current={currentImageIndex}
        title="Run"
      />
    </NodeViewWrapper>
  )
}

View.displayName = 'OImageView'

export default View

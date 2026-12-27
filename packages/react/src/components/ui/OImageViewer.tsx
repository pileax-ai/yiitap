import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
} from 'react'
import { createPortal } from 'react-dom'
import { useCommon } from '../../hooks'
import { cx } from '../../utils'
import { OBtn } from './OBtn'
import './OImageViewer.scss'

export interface OImageViewerProps {
  show?: boolean
  title?: string
  images?: EditorImage[]
  current?: number
  /** Equivalent of Vue's `v-model:show` / `@update:show` */
  onShowChange?: (show: boolean) => void
}

const ZOOM_CONFIG = {
  MIN_SCALE: 0.1,
  MAX_SCALE: 10,
  STEP: 0.1,
  WHEEL_SENSITIVITY: 0.001,
}

export function OImageViewer({
  show = false,
  images = [],
  current = 0,
  onShowChange,
}: OImageViewerProps) {
  const { downloadImage } = useCommon()

  const [currentIndex, setCurrentIndex] = useState(0)
  const [scale, setScale] = useState(1)
  const [rotation, setRotation] = useState(0)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)

  const isDraggingRef = useRef(false)
  const dragStartRef = useRef({ x: 0, y: 0 })
  const imageRef = useRef<HTMLImageElement | null>(null)
  const imageContainerRef = useRef<HTMLDivElement | null>(null)

  const currentImage = (() => {
    const len = images.length
    let value: any = {}
    if (len > 0) {
      value =
        currentIndex >= 0 && currentIndex < len
          ? images.at(currentIndex)
          : images.at(0)
    }

    return value as EditorImage
  })()

  const imageStyle: CSSProperties = {
    transform: `translate(${position.x}px, ${position.y}px) scale(${scale}) rotate(${rotation}deg)`,
    transformOrigin: 'center center',
    cursor: isDragging ? 'grabbing' : scale > 1 ? 'grab' : 'default',
  }

  const scalePercent = parseInt(`${scale * 100}`)

  function onBackgroundClick(event: ReactMouseEvent<HTMLDivElement>) {
    if (event.target === imageContainerRef.current) {
      onClose()
    }
  }

  const onWheel = (event: WheelEvent) => {
    event.preventDefault()

    const delta = -event.deltaY * ZOOM_CONFIG.WHEEL_SENSITIVITY

    let newScale = scale + delta
    newScale = Math.max(
      ZOOM_CONFIG.MIN_SCALE,
      Math.min(ZOOM_CONFIG.MAX_SCALE, newScale)
    )

    if (imageContainerRef.current && imageRef.current) {
      const rect = imageContainerRef.current.getBoundingClientRect()
      const mouseX = event.clientX - rect.left - rect.width / 2
      const mouseY = event.clientY - rect.top - rect.height / 2

      const scaleDiff = newScale - scale
      setPosition({
        x: position.x - mouseX * scaleDiff,
        y: position.y - mouseY * scaleDiff,
      })
    }

    setScale(newScale)
  }
  const onWheelRef = useRef(onWheel)
  onWheelRef.current = onWheel

  const onMouseDown = (event: ReactMouseEvent<HTMLImageElement>) => {
    if (scale <= 1) return

    event.preventDefault()
    isDraggingRef.current = true
    setIsDragging(true)
    dragStartRef.current = {
      x: event.clientX - position.x,
      y: event.clientY - position.y,
    }
  }

  const zoomIn = () => {
    setScale(Math.min(ZOOM_CONFIG.MAX_SCALE, scale + ZOOM_CONFIG.STEP))
  }

  const zoomOut = () => {
    setScale(Math.max(ZOOM_CONFIG.MIN_SCALE, scale - ZOOM_CONFIG.STEP))
  }

  const resetZoom = () => {
    setScale(1)
    setPosition({ x: 0, y: 0 })
  }

  const rotateRight = () => {
    setRotation((rotation) => rotation + 90)
  }

  const onPrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1)
      resetZoom()
    }
  }

  const onNext = () => {
    if (currentIndex < images.length - 1) {
      setCurrentIndex(currentIndex + 1)
      resetZoom()
    }
  }

  const onClose = () => {
    resetZoom()
    onShowChange?.(false)
  }

  const onDownload = () => {
    downloadImage(currentImage.attrs?.src)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (!show) return
    event.preventDefault()
    event.stopPropagation()

    switch (event.key) {
      case '+':
      case '=':
        event.preventDefault()
        zoomIn()
        break
      case '-':
        event.preventDefault()
        zoomOut()
        break
      case '0':
        event.preventDefault()
        resetZoom()
        break
      case 'ArrowLeft':
        if (event.ctrlKey || event.metaKey) {
          event.preventDefault()
          onPrevious()
        }
        break
      case 'ArrowRight':
        if (event.ctrlKey || event.metaKey) {
          event.preventDefault()
          onNext()
        }
        break
      case 'Escape':
        onClose()
        break
    }
  }
  const onKeyDownRef = useRef(onKeyDown)
  onKeyDownRef.current = onKeyDown

  // watch(() => props.current, (newValue) => { currentIndex = newValue; resetZoom() })
  useEffect(() => {
    setCurrentIndex(current)
    resetZoom()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current])

  // onMounted: set initial index and listen for keydown
  useEffect(() => {
    const handler = (event: KeyboardEvent) => onKeyDownRef.current(event)
    document.addEventListener('keydown', handler)
    return () => {
      document.removeEventListener('keydown', handler)
    }
  }, [])

  // @wheel.prevent: React's onWheel listener is passive, so use a native
  // non-passive listener to keep preventDefault working.
  useEffect(() => {
    const el = imageContainerRef.current
    if (!el) return
    const handler = (event: WheelEvent) => onWheelRef.current(event)
    el.addEventListener('wheel', handler, { passive: false })
    return () => {
      el.removeEventListener('wheel', handler)
    }
  }, [show])

  // Drag listeners (added on mousedown, removed on mouseup / unmount)
  useEffect(() => {
    if (!isDragging) return
    const onMouseMove = (event: MouseEvent) => {
      if (!isDraggingRef.current) return
      setPosition({
        x: event.clientX - dragStartRef.current.x,
        y: event.clientY - dragStartRef.current.y,
      })
    }
    const onMouseUp = () => {
      isDraggingRef.current = false
      setIsDragging(false)
    }
    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mouseup', onMouseUp)
    return () => {
      document.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseup', onMouseUp)
    }
  }, [isDragging])

  if (!show) return null

  return createPortal(
    <div className="dialog-overlay o-image-viewer">
      <header>
        <OBtn icon="close" onClick={() => onClose()} />
      </header>

      <div className="dialog-box">
        <div className="dialog-body">
          <div
            className="image-container"
            ref={imageContainerRef}
            onDoubleClick={() => resetZoom()}
            onClick={(event) => onBackgroundClick(event)}
          >
            <img
              ref={imageRef}
              src={currentImage.attrs.src}
              alt="image"
              style={imageStyle}
              onMouseDown={(event) => onMouseDown(event)}
            />
          </div>
        </div>
      </div>

      <footer>
        <div className="action-group">
          <OBtn
            icon="arrow_back"
            className={cx({ disabled: currentIndex <= 0 })}
            onClick={() => onPrevious()}
          />
          <OBtn
            icon="arrow_back"
            iconClass="rotate-180"
            className={cx({ disabled: currentIndex >= images.length - 1 })}
            onClick={() => onNext()}
          />
        </div>
        <div className="action-group">
          <OBtn icon="horizontal_rule" onClick={() => zoomOut()} />
          <div className="o-btn scale">{scalePercent}%</div>
          <OBtn icon="add" onClick={() => zoomIn()} />
          <OBtn
            icon="rotate"
            {...({ flat: '' } as any)}
            onClick={() => rotateRight()}
          />
          <OBtn icon="download" onClick={() => onDownload()} />
          <OBtn icon="close" onClick={() => onClose()} />
        </div>
      </footer>
    </div>,
    document.body
  )
}

OImageViewer.displayName = 'OImageViewer'

export default OImageViewer

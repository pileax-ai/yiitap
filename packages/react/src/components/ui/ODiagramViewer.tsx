import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
} from 'react'
import { createPortal } from 'react-dom'
import { useCommon } from '../../hooks'
import { OBtn } from './OBtn'
import './ODiagramViewer.scss'

export interface ODiagramViewerProps {
  show?: boolean
  title?: string
  svg?: string
  /** Equivalent of Vue's `v-model:show` / `@update:show` */
  onShowChange?: (show: boolean) => void
}

const ZOOM_CONFIG = {
  MIN_SCALE: 0.1,
  MAX_SCALE: 10,
  STEP: 0.1,
  WHEEL_SENSITIVITY: 0.001,
}

export function ODiagramViewer({
  show = false,
  svg = '',
  onShowChange,
}: ODiagramViewerProps) {
  const { commonDownload } = useCommon()

  const [scale, setScale] = useState(1)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)

  const isDraggingRef = useRef(false)
  const dragStartRef = useRef({ x: 0, y: 0 })
  const svgWrapperRef = useRef<HTMLDivElement | null>(null)
  const imageContainerRef = useRef<HTMLDivElement | null>(null)

  const imageStyle: CSSProperties = {
    transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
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

    if (imageContainerRef.current && svgWrapperRef.current) {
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

  const onMouseDown = (event: ReactMouseEvent<HTMLDivElement>) => {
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

  const onClose = () => {
    resetZoom()
    onShowChange?.(false)
  }

  const onDownload = () => {
    if (!svg) {
      return
    }
    const fileName = `mermaid-${Date.now()}.svg`
    commonDownload('svg', fileName, svg)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (!show) return

    switch (event.key) {
      case '+':
      case '=':
        event.preventDefault()
        event.stopPropagation()
        zoomIn()
        break
      case '-':
        event.preventDefault()
        event.stopPropagation()
        zoomOut()
        break
      case '0':
        event.preventDefault()
        event.stopPropagation()
        resetZoom()
        break
      case 'Escape':
        event.preventDefault()
        event.stopPropagation()
        onClose()
        break
    }
  }
  const onKeyDownRef = useRef(onKeyDown)
  onKeyDownRef.current = onKeyDown

  // onMounted: listen for keydown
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
    <div className="dialog-overlay o-diagram-viewer">
      <header>
        <OBtn icon="close" onClick={() => onClose()} />
      </header>

      <div className="dialog-box">
        <div className="dialog-body">
          <div
            className="image-container"
            ref={imageContainerRef}
            onMouseDown={(event) => onMouseDown(event)}
            onDoubleClick={() => resetZoom()}
            onClick={(event) => onBackgroundClick(event)}
          >
            <div
              ref={svgWrapperRef}
              className="mermaid-svg"
              style={imageStyle}
              dangerouslySetInnerHTML={{ __html: svg }}
            />
          </div>
        </div>
      </div>

      <footer>
        <div className="action-group">
          <OBtn icon="horizontal_rule" onClick={() => zoomOut()} />
          <div className="o-btn scale">{scalePercent}%</div>
          <OBtn icon="add" onClick={() => zoomIn()} />
          <OBtn icon="download" onClick={() => onDownload()} />
          <OBtn icon="close" onClick={() => onClose()} />
        </div>
      </footer>
    </div>,
    document.body
  )
}

ODiagramViewer.displayName = 'ODiagramViewer'

export default ODiagramViewer

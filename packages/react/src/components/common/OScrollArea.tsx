import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react'
import { cx } from '@yiitap/shared'
import './OScrollArea.scss'

export interface OScrollAreaProps extends HTMLAttributes<HTMLDivElement> {
  maxHeight?: string
  barSize?: number
  thumbMinSize?: number
  children?: ReactNode
}

export function OScrollArea({
  maxHeight = '480px',
  barSize = 4,
  thumbMinSize = 24,
  className,
  style,
  children,
  ...rest
}: OScrollAreaProps) {
  const contentRef = useRef<HTMLDivElement | null>(null)
  const innerRef = useRef<HTMLDivElement | null>(null)

  const [scrollable, setScrollable] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [thumbHeight, setThumbHeight] = useState(0)
  const [thumbTop, setThumbTop] = useState(0)

  const scrollableRef = useRef(false)
  const thumbHeightRef = useRef(0)
  const thumbTopRef = useRef(0)
  const rafIdRef = useRef(0)

  const setScrollableValue = (value: boolean) => {
    scrollableRef.current = value
    setScrollable(value)
  }
  const setThumbHeightValue = (value: number) => {
    thumbHeightRef.current = value
    setThumbHeight(value)
  }
  const setThumbTopValue = (value: number) => {
    thumbTopRef.current = value
    setThumbTop(value)
  }

  function update() {
    const el = contentRef.current
    if (!el) return

    const { clientHeight, scrollHeight } = el
    const isScrollable = scrollHeight > clientHeight + 1
    setScrollableValue(isScrollable)

    if (!isScrollable) {
      setThumbHeightValue(0)
      setThumbTopValue(0)
      return
    }

    const ratio = clientHeight / scrollHeight
    setThumbHeightValue(Math.max(thumbMinSize, clientHeight * ratio))

    const maxThumbTop = clientHeight - thumbHeightRef.current
    const maxScrollTop = scrollHeight - clientHeight
    setThumbTopValue(
      maxScrollTop > 0 ? (el.scrollTop / maxScrollTop) * maxThumbTop : 0
    )
  }

  function onScroll() {
    if (rafIdRef.current) return
    rafIdRef.current = requestAnimationFrame(() => {
      rafIdRef.current = 0
      const el = contentRef.current
      if (!el || !scrollableRef.current) return
      const { clientHeight, scrollHeight, scrollTop } = el
      const maxThumbTop = clientHeight - thumbHeightRef.current
      const maxScrollTop = scrollHeight - clientHeight
      setThumbTopValue(
        maxScrollTop > 0 ? (scrollTop / maxScrollTop) * maxThumbTop : 0
      )
    })
  }

  /* ---------------- Drag ---------------- */
  const dragStartRef = useRef(0)
  const dragScrollTopRef = useRef(0)

  const onThumbMove = (e: MouseEvent) => {
    const el = contentRef.current
    if (!el) return
    const maxThumbTop = el.clientHeight - thumbHeightRef.current
    const maxScrollTop = el.scrollHeight - el.clientHeight
    if (maxThumbTop <= 0 || maxScrollTop <= 0) return
    const scrollDelta =
      ((e.clientY - dragStartRef.current) / maxThumbTop) * maxScrollTop
    el.scrollTop = dragScrollTopRef.current + scrollDelta
  }

  const onThumbUp = () => {
    setDragging(false)
    document.body.style.userSelect = ''
    document.body.style.cursor = ''
    document.removeEventListener('mousemove', onThumbMove)
    document.removeEventListener('mouseup', onThumbUp)
  }

  const onThumbDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = contentRef.current
    if (!el) return
    setDragging(true)
    dragStartRef.current = e.clientY
    dragScrollTopRef.current = el.scrollTop
    document.body.style.userSelect = 'none'
    document.body.style.cursor = 'grabbing'
    document.addEventListener('mousemove', onThumbMove)
    document.addEventListener('mouseup', onThumbUp)
  }

  useEffect(() => {
    update()

    let ro: ResizeObserver | null = null
    const content = contentRef.current
    const inner = innerRef.current
    if (content && inner && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => update())
      ro.observe(content)
      ro.observe(inner)
    }

    return () => {
      ro?.disconnect()
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current)
      onThumbUp()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const thumbStyle: CSSProperties = {
    height: `${thumbHeight}px`,
    transform: `translateY(${thumbTop}px)`,
  }

  const rootStyle = {
    '--qsa-max-height': maxHeight,
    '--qsa-bar-size': barSize + 'px',
    ...style,
  } as CSSProperties

  return (
    <div className={cx('o-scroll-area', className)} style={rootStyle} {...rest}>
      <div
        ref={contentRef}
        className="o-scroll-area__content"
        onScroll={onScroll}
      >
        <div ref={innerRef} className="o-scroll-area__inner">
          {children}
        </div>
      </div>

      <div
        className={cx('o-scroll-area__bar', { 'is-dragging': dragging })}
        style={{ display: scrollable ? undefined : 'none' }}
      >
        <div
          className="o-scroll-area__thumb"
          style={thumbStyle}
          onMouseDown={(e) => {
            e.preventDefault()
            onThumbDown(e)
          }}
        />
      </div>
    </div>
  )
}

OScrollArea.displayName = 'OScrollArea'

export default OScrollArea

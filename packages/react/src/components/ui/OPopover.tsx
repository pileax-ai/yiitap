/**
 * tippy: https://atomiks.github.io/tippyjs/v6/all-props/
 */
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import tippy, { type Instance, type Placement, type Props } from 'tippy.js'
import 'tippy.js/animations/scale.css'
import 'tippy.js/animations/shift-away.css'
import 'tippy.js/animations/perspective.css'

import { useTheme } from '../../hooks'
import { cx } from '@yiitap/shared'

export interface OPopoverHandle {
  setShow: (show: boolean) => void
}

export interface OPopoverProps {
  disable?: boolean
  arrow?: boolean
  offset?: [number, number]
  /**
   * Placement
   *
   * @see https://atomiks.github.io/tippyjs/#placements
   */
  placement?: string
  /**
   * Tippy trigger mode, e.g. `'mouseenter focus'`, `'click'`, `'manual'`.
   * (Vue's `trigger` prop on OPopover.)
   *
   * @see https://atomiks.github.io/tippyjs/#triggers
   */
  triggerMode?: string
  tippyClass?: string
  contentClass?: string
  event?: any
  delay?: number
  duration?: number
  /** Reference element (Vue's `#trigger` slot) */
  trigger?: ReactNode
  children?: ReactNode
  className?: string
  /** Equivalent of Vue's `v-model:show` / `@update:show` */
  onShowChange?: (show: boolean) => void
  onClickOutside?: () => void
}

export const OPopover = forwardRef<OPopoverHandle, OPopoverProps>(
  function OPopover(
    {
      disable = false,
      arrow = false,
      offset = [0, 10],
      placement = 'bottom-start',
      triggerMode = 'mouseenter focus',
      tippyClass = 'tippy',
      contentClass = '',
      event = {},
      delay = 100,
      duration = 200,
      trigger,
      children,
      className,
      onShowChange,
      onClickOutside,
    },
    ref
  ) {
    const { theme } = useTheme()

    const triggerRef = useRef<HTMLDivElement | null>(null)
    const instanceRef = useRef<Instance<Props> | null>(null)

    // The popover content is rendered into an imperatively created element
    // that tippy.js moves into its popper (appended to <body>). Using a portal
    // keeps React's synthetic events working: React attaches its event
    // listeners to portal containers, so clicks inside the popover are still
    // dispatched after the element leaves the React root.
    const contentElRef = useRef<HTMLDivElement | null>(null)
    if (typeof document !== 'undefined' && !contentElRef.current) {
      contentElRef.current = document.createElement('div')
    }
    if (contentElRef.current) {
      contentElRef.current.className = cx('popover-content', contentClass)
    }

    const latestRef = useRef({
      event,
      tippyClass,
      onShowChange,
      onClickOutside,
      theme,
    })
    latestRef.current = {
      event,
      tippyClass,
      onShowChange,
      onClickOutside,
      theme,
    }

    function getReferenceClientRect() {
      const event = latestRef.current.event
      return {
        width: 0,
        height: 0,
        left: event.clientX,
        right: event.clientX,
        top: event.clientY,
        bottom: event.clientY,
        x: event?.clientX || 0,
        y: event?.clientY || 0,
        toJSON: () => ({
          width: 100,
          height: 100,
          left: event?.clientX || 0,
          top: event?.clientY || 0,
        }),
      }
    }

    function setShow(show: boolean) {
      const instance = instanceRef.current
      if (!instance || instance.state.isDestroyed) return

      if (show) {
        instance.setProps({
          getReferenceClientRect: latestRef.current.event?.clientX
            ? getReferenceClientRect
            : null,
        })
        instance.show()
      } else {
        instance.hide()
      }
    }

    useImperativeHandle(ref, () => ({ setShow }), [])

    useEffect(() => {
      const triggerEl = triggerRef.current
      if (!triggerEl) return

      const instance = tippy(triggerEl, {
        appendTo: () => document.body,
        animation: 'shift-away', // perspective, scale, shift-away
        arrow,
        content: contentElRef.current ?? undefined,
        duration,
        delay,
        interactive: true,
        offset,
        placement: placement as Placement,
        trigger: triggerMode,
        theme: latestRef.current.theme,
        onShow: (inst) => {
          inst.popper.classList.add(latestRef.current.tippyClass || 'tippy')
          latestRef.current.onShowChange?.(true)
        },
        onHide: () => {
          latestRef.current.onShowChange?.(false)
        },
        onClickOutside: () => {
          latestRef.current.onClickOutside?.()
        },
      })

      instanceRef.current = instance

      return () => {
        instance.destroy()
        instanceRef.current = null
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
      const instance = instanceRef.current
      if (instance && !instance.state.isDestroyed) {
        instance.setProps({ theme })
      }
    }, [theme])

    return (
      <div
        ref={triggerRef}
        data-tippy-role="popover"
        className={cx('o-popover', className)}
      >
        {trigger}
        {!disable &&
          contentElRef.current &&
          createPortal(children, contentElRef.current)}
      </div>
    )
  }
)

OPopover.displayName = 'OPopover'

export default OPopover

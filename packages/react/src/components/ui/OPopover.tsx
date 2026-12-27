/**
 * tippy: https://atomiks.github.io/tippyjs/v6/all-props/
 */
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useImperativeHandle,
  useMemo,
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

type PopoverAncestorListener = (open: boolean) => void

const PopoverAncestorsContext = createContext<PopoverAncestorListener[]>([])

// Maps a popover's content element to its trigger element so clicks can be
// traced back through nested popovers (a submenu's popper is appended directly
// to <body>, outside the outer popover's popper DOM).
const popoverContentOwners = new WeakMap<Element, Element>()

function closestPopoverContent(el: Element | null): Element | null {
  return el?.closest('.popover-content') ?? null
}

function isTargetInNestedPopover(instance: Instance<Props>, event: Event) {
  const target = (event.composedPath?.()[0] ?? event.target) as Element | null
  if (!target || typeof target.closest !== 'function') return false

  let contentEl: Element | null = closestPopoverContent(target)
  while (contentEl) {
    const owner = popoverContentOwners.get(contentEl)
    if (!owner) break
    if (instance.popper.contains(owner)) return true
    contentEl = closestPopoverContent(owner)
  }
  return false
}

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

    const parentAncestorListeners = useContext(PopoverAncestorsContext)
    const parentAncestorListenersRef = useRef(parentAncestorListeners)
    parentAncestorListenersRef.current = parentAncestorListeners

    const notifiedOpenRef = useRef(false)
    const nestedOpenCountRef = useRef(0)
    const originalHideOnClickRef = useRef<Props['hideOnClick']>(true)

    const notifyAncestors = useCallback((open: boolean) => {
      if (open === notifiedOpenRef.current) return
      notifiedOpenRef.current = open
      parentAncestorListenersRef.current.forEach((listener) => listener(open))
    }, [])

    const handleNestedOpenChange = useCallback((open: boolean) => {
      const prev = nestedOpenCountRef.current
      const next = Math.max(0, prev + (open ? 1 : -1))
      nestedOpenCountRef.current = next

      const instance = instanceRef.current
      if (!instance || instance.state.isDestroyed) return

      if (prev === 0 && next > 0) {
        // A nested popover is open: a click inside its popper is outside this
        // popper's DOM, so prevent tippy from hiding this popover on mousedown.
        originalHideOnClickRef.current = instance.props.hideOnClick
        instance.setProps({ hideOnClick: false })
      } else if (prev > 0 && next === 0) {
        instance.setProps({ hideOnClick: originalHideOnClickRef.current })
      }
    }, [])

    const childAncestorListeners = useMemo(
      () => [...parentAncestorListeners, handleNestedOpenChange],
      [parentAncestorListeners, handleNestedOpenChange]
    )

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
      const contentEl = contentElRef.current
      if (!triggerEl) return

      if (contentEl) {
        popoverContentOwners.set(contentEl, triggerEl)
      }

      const instance = tippy(triggerEl, {
        appendTo: () => document.body,
        animation: 'shift-away', // perspective, scale, shift-away
        arrow,
        content: contentEl ?? undefined,
        duration,
        delay,
        hideOnClick: nestedOpenCountRef.current > 0 ? false : true,
        interactive: true,
        offset,
        placement: placement as Placement,
        trigger: triggerMode,
        theme: latestRef.current.theme,
        onShow: (inst) => {
          inst.popper.classList.add(latestRef.current.tippyClass || 'tippy')
          latestRef.current.onShowChange?.(true)
          notifyAncestors(true)
        },
        onHide: () => {
          latestRef.current.onShowChange?.(false)
          notifyAncestors(false)
        },
        onClickOutside: (inst, event) => {
          if (isTargetInNestedPopover(inst, event)) return
          latestRef.current.onClickOutside?.()
        },
      })

      instanceRef.current = instance

      return () => {
        instance.destroy()
        instanceRef.current = null
        if (contentEl) {
          popoverContentOwners.delete(contentEl)
        }
        notifyAncestors(false)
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
          createPortal(
            <PopoverAncestorsContext.Provider value={childAncestorListeners}>
              {children}
            </PopoverAncestorsContext.Provider>,
            contentElRef.current
          )}
      </div>
    )
  }
)

OPopover.displayName = 'OPopover'

export default OPopover

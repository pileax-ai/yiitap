/**
 * tippy: https://atomiks.github.io/tippyjs/v6/all-props/
 */
import { useEffect, useRef, type ReactNode } from 'react'
import tippy, { type Instance, type Placement, type Props } from 'tippy.js'
import 'tippy.js/animations/perspective.css'

import { useTheme } from '../../hooks'
import { cx } from '@yiitap/shared'
import './OTooltip.scss'

export interface OTooltipProps {
  placement?: string
  /**
   * Tippy trigger mode, e.g. `'mouseenter focus'` or `'click'`.
   * (Vue's `trigger` prop on OTooltip.)
   */
  triggerMode?: string
  delay?: number
  duration?: number
  offset?: [number, number]
  /** Reference element (Vue's `#trigger` slot) */
  trigger?: ReactNode
  /** Tooltip content (Vue's default slot) */
  children?: ReactNode
  className?: string
}

export function OTooltip({
  placement = 'top',
  triggerMode = 'mouseenter focus',
  delay = 100,
  duration = 100,
  offset = [0, 10],
  trigger,
  children,
  className,
}: OTooltipProps) {
  const { theme } = useTheme()

  const triggerRef = useRef<HTMLDivElement | null>(null)
  const contentRef = useRef<HTMLDivElement | null>(null)
  const instanceRef = useRef<Instance<Props> | null>(null)
  const themeRef = useRef(theme)
  themeRef.current = theme

  useEffect(() => {
    if (!triggerRef.current) return

    const instance = tippy(triggerRef.current, {
      appendTo: () => document.body,
      animation: 'perspective', // scale, shift-away
      content: contentRef.current ?? undefined,
      duration,
      delay,
      interactive: true,
      offset,
      placement: placement as Placement,
      trigger: triggerMode,
      theme: themeRef.current,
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
      data-tippy-role="tooltip"
      className={cx('o-tooltip', className)}
    >
      {trigger}
      <div ref={contentRef} className="tooltip-content">
        {children}
      </div>
    </div>
  )
}

OTooltip.displayName = 'OTooltip'

export default OTooltip

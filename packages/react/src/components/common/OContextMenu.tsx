import { useEffect, useRef, type ReactNode } from 'react'
import { OPopover, type OPopoverHandle } from '../ui/OPopover'
import './OContextMenu.scss'

export interface OContextMenuProps {
  /** Vue's `modelValue` */
  show?: boolean
  clientX?: number
  clientY?: number
  event?: any
  children?: ReactNode
  className?: string
  onShowChange?: (show: boolean) => void
}

export function OContextMenu({
  show = false,
  clientX = 0,
  clientY = 0,
  event = {},
  children,
  className,
  onShowChange,
}: OContextMenuProps) {
  const popoverRef = useRef<OPopoverHandle>(null)

  useEffect(() => {
    if (show) {
      // make sure event has been set
      const timer = setTimeout(() => {
        popoverRef.current?.setShow(true)
      }, 0)
      return () => clearTimeout(timer)
    } else {
      popoverRef.current?.setShow(false)
    }
  }, [show])

  const effectiveEvent =
    event && Object.keys(event).length > 0 ? event : { clientX, clientY }

  return (
    <OPopover
      ref={popoverRef}
      className={className}
      placement="bottom-start"
      triggerMode="manual"
      arrow={false}
      event={effectiveEvent}
      onShowChange={(value) => onShowChange?.(value)}
      onClickOutside={() => onShowChange?.(false)}
    >
      {children}
    </OPopover>
  )
}

OContextMenu.displayName = 'OContextMenu'

export default OContextMenu

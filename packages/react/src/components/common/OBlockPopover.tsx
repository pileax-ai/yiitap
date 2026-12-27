import { useEffect, useRef, type ReactNode } from 'react'
import { cx } from '@yiitap/shared'
import { OPopover, type OPopoverHandle } from '../ui/OPopover'
import './OBlockPopover.scss'

export interface OBlockPopoverProps {
  /** Vue's `modelValue` */
  show?: boolean
  placement?: string
  showArrow?: boolean
  hideClickOutside?: boolean
  readonly?: boolean
  tippyClass?: string
  contentClass?: string
  offset?: [number, number]
  /** The trigger element (Vue's default slot) */
  trigger?: ReactNode
  /** The popover body (Vue's `#popover-content` slot) */
  popoverContent?: ReactNode
  className?: string
  onShowChange?: (show: boolean) => void
}

export function OBlockPopover({
  show = false,
  placement = 'bottom-center',
  showArrow = false,
  hideClickOutside = false,
  readonly = false,
  tippyClass = '',
  contentClass = '',
  offset = [0, 10],
  trigger,
  popoverContent,
  className,
  onShowChange,
}: OBlockPopoverProps) {
  const popoverRef = useRef<OPopoverHandle>(null)

  useEffect(() => {
    if (show && !readonly) {
      popoverRef.current?.setShow(true)
    } else {
      popoverRef.current?.setShow(false)
    }
  }, [show, readonly])

  useEffect(() => {
    return () => {
      popoverRef.current?.setShow(false)
    }
  }, [])

  return (
    <OPopover
      ref={popoverRef}
      className={cx('o-block-popover', className)}
      placement={placement}
      tippyClass={tippyClass}
      contentClass={contentClass}
      triggerMode="manual"
      arrow={showArrow}
      offset={offset}
      trigger={trigger}
      onShowChange={(value) => onShowChange?.(value)}
      onClickOutside={() => {
        if (hideClickOutside) {
          onShowChange?.(false)
        }
      }}
    >
      {popoverContent}
    </OPopover>
  )
}

OBlockPopover.displayName = 'OBlockPopover'

export default OBlockPopover

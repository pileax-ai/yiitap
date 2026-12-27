import { useEffect, useState, type ReactNode } from 'react'
import { OBlockPopover } from './OBlockPopover'
import { OTooltip } from '../ui/OTooltip'
import { cx } from '@yiitap/shared'
import './OTableCellHandler.scss'

export interface OTableCellHandlerProps {
  /** Vue's `modelValue` */
  show?: boolean
  row?: boolean
  column?: boolean
  tooltip?: string
  placement?: string
  offset?: [number, number]
  tippyClass?: string
  contentClass?: string | Record<string, any>
  tooltipPlacement?: string
  tooltipOffset?: [number, number]
  className?: string
  children?: ReactNode
  onShowChange?: (show: boolean) => void
  onAdd?: () => void
}

export function OTableCellHandler({
  show = false,
  row = false,
  column = false,
  tooltip = '',
  placement = 'top',
  offset = [0, 0],
  tippyClass = '',
  contentClass = '',
  tooltipPlacement = 'top',
  tooltipOffset = [0, 2],
  className,
  children,
  onShowChange,
  onAdd,
}: OTableCellHandlerProps) {
  const [showPopover, setShowPopover] = useState(false)

  useEffect(() => {
    setShowPopover(show)
  }, [show])

  function onClickHandler() {
    setTimeout(() => {
      setShowPopover(true)
    }, 0)
  }

  return (
    <div
      className={cx(
        'o-table-cell-handler',
        { 'o-row': row, 'o-column': column },
        className
      )}
      onClick={() => onClickHandler()}
    >
      <OBlockPopover
        show={showPopover}
        onShowChange={(value) => {
          setShowPopover(value)
          onShowChange?.(value)
        }}
        placement={placement}
        tippyClass={tippyClass}
        offset={offset}
        hideClickOutside
        trigger={
          <section
            className={cx(
              'handler-trigger',
              contentClass,
              showPopover ? 'active' : ''
            )}
            onClick={() => onClickHandler()}
          >
            <div className="handler">
              <svg
                width="24"
                height="12"
                viewBox="0 0 24 12"
                fill="currentColor"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle cx="2" cy="2" r="2" />
                <circle cx="2" cy="10" r="2" />
                <circle cx="12" cy="2" r="2" />
                <circle cx="12" cy="10" r="2" />
                <circle cx="22" cy="2" r="2" />
                <circle cx="22" cy="10" r="2" />
              </svg>
            </div>
          </section>
        }
        popoverContent={children}
      />

      <div className="add">
        <div className="indicator">
          <svg width="3" height="3" viewBox="0 0 3 3" fill="none">
            <circle cx="1.5" cy="1.5" r="1.5" fill="#BBBFC4"></circle>
          </svg>
        </div>

        <OTooltip
          placement={tooltipPlacement}
          offset={tooltipOffset}
          trigger={
            <div
              className="circle-button"
              onClick={(e) => {
                e.stopPropagation()
                onAdd?.()
              }}
            >
              <div className="plus"></div>
            </div>
          }
        >
          {tooltip}
        </OTooltip>
      </div>
    </div>
  )
}

OTableCellHandler.displayName = 'OTableCellHandler'

export default OTableCellHandler

import type { CSSProperties, MouseEvent, ReactNode } from 'react'
import { cx, type ClassValue } from '@yiitap/shared'
import { OIcon } from '../ui/OIcon'
import { OTooltip } from '../ui/OTooltip'
import './OCommonBtn.scss'

export interface OCommonBtnProps {
  icon?: string
  color?: string
  background?: string
  tooltip?: string
  placement?: string
  disabled?: boolean
  loading?: boolean
  contentClass?: ClassValue
  contentStyle?: CSSProperties | string
  iconClass?: ClassValue
  children?: ReactNode
  className?: string
  onClick?: (event: MouseEvent<HTMLDivElement>) => void
}

export function OCommonBtn({
  icon = '',
  color = '',
  background = '',
  tooltip = '',
  placement = 'top',
  disabled = false,
  loading = false,
  contentClass = '',
  contentStyle = '',
  iconClass = '',
  children,
  className,
  onClick,
}: OCommonBtnProps) {
  function handleClick(event: MouseEvent<HTMLDivElement>) {
    event.stopPropagation()
    if (!loading) {
      onClick?.(event)
    }
  }

  return (
    <OTooltip
      placement={placement}
      className={className}
      trigger={
        <div
          className={cx('o-menubar-btn o-command-btn o-btn', contentClass)}
          style={contentStyle ? (contentStyle as CSSProperties) : undefined}
          onClick={handleClick}
        >
          {loading ? (
            <div className="spinner"></div>
          ) : (
            <OIcon name={icon} color={color} className={cx(iconClass)} />
          )}
          {children}
        </div>
      }
    >
      {tooltip}
    </OTooltip>
  )
}

OCommonBtn.displayName = 'OCommonBtn'

export default OCommonBtn

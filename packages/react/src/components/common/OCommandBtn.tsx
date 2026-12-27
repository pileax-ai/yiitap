import type { CSSProperties, MouseEvent, ReactNode } from 'react'
import { cx, type ClassValue } from '@yiitap/shared'
import { OIcon } from '../ui/OIcon'
import { OTooltip } from '../ui/OTooltip'
import './OCommandBtn.scss'

export interface OCommandBtnProps {
  icon?: string
  color?: string
  background?: string
  tooltip?: string
  placement?: string
  disabled?: boolean
  contentClass?: ClassValue
  contentStyle?: CSSProperties | string
  iconClass?: ClassValue
  children?: ReactNode
  className?: string
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void
}

export function OCommandBtn({
  icon = '',
  color = '',
  background = '',
  tooltip = '',
  placement = 'top',
  disabled = false,
  contentClass = '',
  contentStyle = '',
  iconClass = '',
  children,
  className,
  onClick,
}: OCommandBtnProps) {
  return (
    <OTooltip
      placement={placement}
      className={className}
      trigger={
        <button
          className={cx('o-menubar-btn o-command-btn o-btn', contentClass)}
          style={contentStyle ? (contentStyle as CSSProperties) : undefined}
          disabled={disabled}
          onClick={(event) => onClick?.(event)}
        >
          {icon ? (
            <OIcon name={icon} color={color} className={cx(iconClass)} />
          ) : null}
          {children}
        </button>
      }
    >
      {tooltip}
    </OTooltip>
  )
}

OCommandBtn.displayName = 'OCommandBtn'

export default OCommandBtn

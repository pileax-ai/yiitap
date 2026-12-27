import type { CSSProperties, MouseEvent, ReactNode } from 'react'
import { cx, type ClassValue } from '@yiitap/shared'
import { OIcon } from '../ui/OIcon'
import { OTooltip } from '../ui/OTooltip'
import './OMenubarBtn.scss'

export interface OMenubarBtnProps {
  icon?: string
  color?: string
  background?: string
  tooltip?: string
  placement?: string
  contentClass?: ClassValue
  contentStyle?: CSSProperties | string
  iconClass?: ClassValue
  children?: ReactNode
  className?: string
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void
}

export function OMenubarBtn({
  icon = '',
  color = '',
  background = '',
  tooltip = '',
  placement = 'top',
  contentClass = '',
  contentStyle = '',
  iconClass = '',
  children,
  className,
  onClick,
}: OMenubarBtnProps) {
  return (
    <OTooltip
      placement={placement}
      className={className}
      trigger={
        <button
          className={cx('o-menubar-btn o-command-btn o-btn', contentClass)}
          style={contentStyle ? (contentStyle as CSSProperties) : undefined}
          onClick={(event) => onClick?.(event)}
        >
          <OIcon name={icon} color={color} className={cx(iconClass)} />
          {children}
        </button>
      }
    >
      {tooltip}
    </OTooltip>
  )
}

OMenubarBtn.displayName = 'OMenubarBtn'

export default OMenubarBtn

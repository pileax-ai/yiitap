import type { HTMLAttributes, ReactNode } from 'react'
import { cx, type ClassValue } from '@yiitap/shared'
import { OIcon } from './OIcon'
import './OIconLabel.scss'

export interface OIconLabelProps extends HTMLAttributes<HTMLDivElement> {
  icon?: string
  iconClass?: ClassValue
  label?: string
  children?: ReactNode
}

export function OIconLabel({
  icon = '',
  iconClass = '',
  label = '',
  className,
  children,
  ...rest
}: OIconLabelProps) {
  return (
    <div className={cx('o-icon-label', className)} {...rest}>
      {icon && <OIcon name={icon} className={cx(iconClass)} />}
      <div>
        {label}
        {children}
      </div>
    </div>
  )
}

OIconLabel.displayName = 'OIconLabel'

export default OIconLabel

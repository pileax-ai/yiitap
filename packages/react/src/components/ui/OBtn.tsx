import type { ButtonHTMLAttributes, MouseEvent, ReactNode } from 'react'
import { cx, type ClassValue } from '@yiitap/shared'
import { OIcon } from './OIcon'
import './OBtn.scss'

export interface OBtnProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'type'
> {
  icon?: string
  iconClass?: ClassValue
  label?: string
  type?: string
  disabled?: boolean
  loading?: boolean
  children?: ReactNode
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void
}

export function OBtn({
  icon = '',
  iconClass = '',
  label = '',
  type = '',
  disabled = false,
  loading = false,
  className,
  onClick,
  children,
  ...rest
}: OBtnProps) {
  return (
    <button
      className={cx('o-btn', type ? `type-${type}` : '', className)}
      disabled={disabled}
      onClick={onClick}
      {...rest}
    >
      {loading ? (
        <div className="spinner"></div>
      ) : (
        icon && <OIcon name={icon} className={cx(iconClass)} />
      )}
      {label && <span className="o-btn__label">{label}</span>}
      {children}
    </button>
  )
}

OBtn.displayName = 'OBtn'

export default OBtn

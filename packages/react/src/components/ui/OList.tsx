import type { HTMLAttributes, ReactNode } from 'react'
import { cx } from '../../utils'
import './OList.scss'

export interface OListProps extends HTMLAttributes<HTMLUListElement> {
  clickable?: boolean
  hoverable?: boolean
  children?: ReactNode
}

export function OList({
  clickable = false,
  hoverable = false,
  className,
  children,
  ...rest
}: OListProps) {
  return (
    <ul
      className={cx('o-list', { clickable, hoverable }, className)}
      {...rest}
    >
      {children}
    </ul>
  )
}

OList.displayName = 'OList'

export default OList

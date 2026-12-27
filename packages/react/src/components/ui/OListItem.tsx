import type { HTMLAttributes, ReactNode } from 'react'
import { cx } from '@yiitap/shared'
import './OListItem.scss'

export interface OListItemProps extends Omit<
  HTMLAttributes<HTMLLIElement>,
  'prefix'
> {
  hoverable?: boolean
  prefix?: ReactNode
  suffix?: ReactNode
  children?: ReactNode
}

export function OListItem({
  hoverable = false,
  prefix,
  suffix,
  className,
  children,
  ...rest
}: OListItemProps) {
  return (
    <li className={cx('o-list-item', { hoverable }, className)} {...rest}>
      <div className="o-list-item__prefix">{prefix}</div>
      <div className="o-list-item__main">{children}</div>
      <div className="o-list-item__suffix">{suffix}</div>
    </li>
  )
}

OListItem.displayName = 'OListItem'

export default OListItem

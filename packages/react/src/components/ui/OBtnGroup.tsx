import type { HTMLAttributes, ReactNode } from 'react'
import { cx } from '@yiitap/shared'
import './OBtnGroup.scss'

export interface OBtnGroupProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode
}

export function OBtnGroup({ className, children, ...rest }: OBtnGroupProps) {
  return (
    <div className={cx('o-btn-group', className)} {...rest}>
      {children}
    </div>
  )
}

OBtnGroup.displayName = 'OBtnGroup'

export default OBtnGroup

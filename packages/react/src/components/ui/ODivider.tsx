import type { HTMLAttributes } from 'react'
import { cx } from '../../utils'
import './ODivider.scss'

export interface ODividerProps extends HTMLAttributes<HTMLDivElement> {
  vertical?: boolean
}

export function ODivider({
  vertical = false,
  className,
  ...rest
}: ODividerProps) {
  return (
    <div
      className={cx(
        'o-divider',
        { 'o-divider-vertical': vertical },
        className
      )}
      {...rest}
    />
  )
}

ODivider.displayName = 'ODivider'

export default ODivider

import type { HTMLAttributes } from 'react'
import { cx } from '@yiitap/shared'
import './OIcon.scss'

export interface OIconProps extends Omit<
  HTMLAttributes<HTMLSpanElement>,
  'color'
> {
  /**
   * Icon name
   */
  name?: string
  /**
   * Icon color, color name, or hex value
   */
  color?: string
  /**
   * Small
   */
  small?: boolean
}

/**
 * Use yiitap-icon iconfont.
 */
export function OIcon({
  name = '',
  color = '',
  small = false,
  className,
  style,
  ...rest
}: OIconProps) {
  return (
    <span
      className={cx('o-icon', { small }, className)}
      style={{ color, ...style }}
      {...rest}
    >
      <i className={cx('yiitip-icon', `icon-${name}`)} />
    </span>
  )
}

OIcon.displayName = 'OIcon'

export default OIcon

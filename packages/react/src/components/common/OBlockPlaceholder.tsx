import type { HTMLAttributes, ReactNode } from 'react'
import { cx } from '@yiitap/shared'
import { OIcon } from '../ui/OIcon'
import { OTooltip } from '../ui/OTooltip'
import './OBlockPlaceholder.scss'

export interface OBlockPlaceholderProps extends HTMLAttributes<HTMLElement> {
  icon?: string
  placeholder?: string
  tooltip?: boolean
  autogrow?: boolean
  right?: ReactNode
  children?: ReactNode
}

export function OBlockPlaceholder({
  icon = 'image',
  placeholder = '',
  tooltip = false,
  autogrow = false,
  right,
  children,
  className,
  ...rest
}: OBlockPlaceholderProps) {
  return (
    <section
      className={cx('o-block-placeholder', { autogrow }, className)}
      {...rest}
    >
      <div className="left">
        <div className="icon">
          <OIcon name={icon} />
        </div>
        <div className="placeholder">
          {tooltip ? (
            <OTooltip className="o-tooltip" trigger={placeholder}>
              {placeholder}
            </OTooltip>
          ) : (
            placeholder
          )}

          {children}
        </div>
      </div>
      <div className="right">{right}</div>
    </section>
  )
}

OBlockPlaceholder.displayName = 'OBlockPlaceholder'

export default OBlockPlaceholder

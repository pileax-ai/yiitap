import type { HTMLAttributes } from 'react'
import { cx } from '@yiitap/shared'
import './OCheckbox.scss'

export interface OCheckboxProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'onChange'
> {
  value?: boolean
  label?: string
  onChange?: (value: boolean) => void
}

export function OCheckbox({
  value = false,
  label = '',
  className,
  onChange,
  ...rest
}: OCheckboxProps) {
  return (
    <div className={cx('o-checkbox', className)} {...rest}>
      <div className="o-checkbox__main">
        <input
          type="checkbox"
          checked={value}
          onChange={(e) => onChange?.(e.target.checked)}
        />
      </div>
      <div className="o-checkbox__suffix">{label}</div>
    </div>
  )
}

OCheckbox.displayName = 'OCheckbox'

export default OCheckbox

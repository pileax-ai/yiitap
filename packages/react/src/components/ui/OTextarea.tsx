import {
  forwardRef,
  useImperativeHandle,
  useRef,
  type HTMLAttributes,
  type ReactNode,
} from 'react'
import { cx } from '@yiitap/shared'
import { OIcon } from './OIcon'
import './OTextarea.scss'

export interface OTextareaHandle {
  clear: () => void
  focus: () => void
}

export interface OTextareaProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'onChange' | 'onFocus' | 'onBlur' | 'prefix'
> {
  value?: string
  placeholder?: string
  autocomplete?: string
  clearable?: boolean
  readonly?: boolean
  rows?: number
  prefix?: ReactNode
  suffix?: ReactNode
  onChange?: (value: string) => void
  onFocus?: () => void
  onBlur?: () => void
}

export const OTextarea = forwardRef<OTextareaHandle, OTextareaProps>(
  function OTextarea(
    {
      value = '',
      placeholder = '',
      autocomplete = '',
      clearable = false,
      readonly = false,
      rows = 3,
      prefix,
      suffix,
      className,
      onChange,
      onFocus,
      onBlur,
      ...rest
    },
    ref
  ) {
    const inputRef = useRef<HTMLTextAreaElement | null>(null)

    function focus() {
      inputRef.current?.focus()
    }

    function clear() {
      onChange?.('')
      focus()
    }

    useImperativeHandle(ref, () => ({ clear, focus }), [onChange])

    return (
      <div className={cx('o-textarea o-field', className)} {...rest}>
        <div className="o-textarea__prefix">{prefix}</div>
        <div className="o-textarea__main">
          <textarea
            ref={inputRef}
            value={value}
            placeholder={placeholder}
            autoComplete={autocomplete}
            rows={rows}
            readOnly={readonly}
            onChange={(event) => onChange?.(event.target.value)}
            onFocus={() => onFocus?.()}
            onBlur={() => onBlur?.()}
          />
        </div>
        <div className="o-textarea__suffix">
          {suffix}
          {clearable && value && (
            <OIcon name="close" className="clear o-tips" onClick={clear} />
          )}
        </div>
      </div>
    )
  }
)

OTextarea.displayName = 'OTextarea'

export default OTextarea

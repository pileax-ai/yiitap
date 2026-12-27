import {
  forwardRef,
  useImperativeHandle,
  useRef,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { cx } from '../../utils'
import { OIcon } from './OIcon'
import './OInput.scss'

export interface OInputHandle {
  clear: () => void
  focus: () => void
}

export interface OInputProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'onFocus' | 'onBlur' | 'prefix' | 'tabIndex'> {
  value?: string
  type?: string
  placeholder?: string
  tabIndex?: string | number
  autocomplete?: string
  clearable?: boolean
  errorMessage?: string
  prefix?: ReactNode
  suffix?: ReactNode
  bottom?: ReactNode
  onChange?: (value: string) => void
  onFocus?: () => void
  onBlur?: () => void
  onEnter?: () => void
  onClear?: () => void
}

export const OInput = forwardRef<OInputHandle, OInputProps>(function OInput(
  {
    value = '',
    type = 'text',
    placeholder = '',
    tabIndex = '',
    autocomplete = '',
    clearable = false,
    errorMessage = '',
    prefix,
    suffix,
    bottom,
    className,
    onChange,
    onFocus,
    onBlur,
    onEnter,
    onClear,
    ...rest
  },
  ref
) {
  const inputRef = useRef<HTMLInputElement | null>(null)

  function focus() {
    inputRef.current?.focus()
  }

  function clear() {
    onChange?.('')
    focus()
    onClear?.()
  }

  useImperativeHandle(ref, () => ({ clear, focus }), [onChange, onClear])

  function onKeyUp(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      onEnter?.()
    }
  }

  return (
    <div
      className={cx('o-input o-field', `type-${type}`, className)}
      {...rest}
    >
      <div className="o-input-native">
        <div className="o-input-native__prefix">{prefix}</div>
        <div className="o-input-native__main">
          <input
            ref={inputRef}
            value={value}
            type={type}
            placeholder={placeholder}
            autoComplete={autocomplete}
            tabIndex={tabIndex as any}
            onChange={(event) => onChange?.(event.target.value)}
            onFocus={() => onFocus?.()}
            onBlur={() => onBlur?.()}
            onKeyUp={onKeyUp}
          />
        </div>
        <div className="o-input-native__suffix">
          {suffix}
          {clearable && value && (
            <OIcon name="close" className="clear o-tips" onClick={clear} />
          )}
        </div>
      </div>
      <div className="o-input-bottom">
        {errorMessage && <div className="o-text-error">{errorMessage}</div>}
        {bottom}
      </div>
    </div>
  )
})

OInput.displayName = 'OInput'

export default OInput

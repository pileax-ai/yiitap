import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import useI18n from '../../hooks/useI18n'
import { cx } from '../../utils'
import { OBtn } from '../ui/OBtn'
import { OIcon } from '../ui/OIcon'
import { OInput, type OInputHandle } from '../ui/OInput'
import './OMetaInput.scss'

export interface OMetaInputProps {
  val?: string
  title?: string
  type?: string
  icon?: string
  secondIcon?: string
  secondLabel?: string
  headerRight?: ReactNode
  onCancel?: () => void
  onConfirm?: (value: string) => void
  className?: string
  style?: CSSProperties
  [key: string]: any
}

export function OMetaInput({
  val = '',
  title = 'Link',
  type = 'link',
  icon = 'link',
  secondIcon = '',
  secondLabel = '',
  headerRight,
  onCancel,
  onConfirm: onConfirmProp,
  className,
  style,
  ...rest
}: OMetaInputProps) {
  const { tr } = useI18n()
  const inputRef = useRef<OInputHandle>(null)
  const [value, setValue] = useState('')

  function onConfirm() {
    onConfirmProp?.(value)
  }

  useEffect(() => {
    setValue(val)

    const timer = setTimeout(() => {
      inputRef.current?.focus()
    }, 0)

    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <section
      className={cx('o-meta-input', className)}
      style={style}
      {...rest}
    >
      <section className="header">
        <div className="title">{title}</div>
        <div>{headerRight}</div>
      </section>
      <section className="fields">
        <OInput
          ref={inputRef}
          value={value}
          onChange={setValue}
          type="text"
          clearable
          onEnter={onConfirm}
          prefix={<OIcon name={icon} className="o-tips" />}
        />
      </section>
      <footer className="actions">
        <OBtn type="tertiary" onClick={() => onCancel?.()}>
          {tr('label.cancel')}
        </OBtn>
        <OBtn type="info" onClick={onConfirm}>
          {tr('label.ok')}
        </OBtn>
      </footer>
    </section>
  )
}

OMetaInput.displayName = 'OMetaInput'

export default OMetaInput

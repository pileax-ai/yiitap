import { useEffect, useRef, useState } from 'react'
import { OBtn } from '../../ui/OBtn'
import { OIcon } from '../../ui/OIcon'
import { OInput, type OInputHandle } from '../../ui/OInput'
import useI18n from '../../../hooks/useI18n'
import { cx } from '../../../utils'
import './Link.scss'

export interface OMediaFormLinkProps {
  val?: string
  type?: string
  className?: string
  onInput?: (value: string) => void
}

export function Link({
  val = '',
  type = '',
  className,
  onInput,
}: OMediaFormLinkProps) {
  const { tr } = useI18n()

  const placeholder = (() => {
    switch (type) {
      case 'image':
      case 'video':
      case 'model':
        return tr(`label.linkPlaceholder.${type}`)
      default:
        return tr('label.link')
    }
  })()

  const inputRef = useRef<OInputHandle>(null)
  const [inputStatus, setInputStatus] = useState('')
  const [value, setValue] = useState('')

  function validate() {
    if (value) {
      setInputStatus('null')
      return true
    } else {
      setInputStatus('error')
      return false
    }
  }

  function onConfirm() {
    if (!validate()) return

    onInput?.(value)
  }

  useEffect(() => {
    setValue(val)

    const timer = setTimeout(() => {
      inputRef.current?.focus()
    }, 0)
    return () => clearTimeout(timer)
  }, [])

  return (
    <section className={cx('o-media-link', className)}>
      <section className="fields">
        <OInput
          ref={inputRef}
          value={value}
          onChange={setValue}
          placeholder={placeholder}
          type="text"
          clearable
          onEnter={onConfirm}
          {...({ status: inputStatus } as any)}
          prefix={<OIcon name="link" className="o-tips" />}
        />
      </section>
      <footer className="actions">
        <OBtn type="info" onClick={() => onConfirm()}>
          {tr('label.ok')}
        </OBtn>
      </footer>
    </section>
  )
}

Link.displayName = 'Link'

export default Link

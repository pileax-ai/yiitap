import { useEffect, useRef, useState } from 'react'
import { OBtn } from '../ui/OBtn'
import { OIcon } from '../ui/OIcon'
import { OInput, type OInputHandle } from '../ui/OInput'
import useI18n from '../../hooks/useI18n'
import { cx } from '@yiitap/shared'
import './OMediaInput.scss'

export interface OMediaInputProps {
  val?: string
  type?: string
  className?: string
  onInput?: (value: string) => void
}

export function OMediaInput({
  val = '',
  type = '',
  className,
  onInput,
}: OMediaInputProps) {
  const { tr } = useI18n()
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
    <section className={cx('o-media-input', className)}>
      <section className="fields">
        <div className="o-media-title">{tr('label.link')}</div>
        <OInput
          ref={inputRef}
          value={value}
          onChange={setValue}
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

OMediaInput.displayName = 'OMediaInput'

export default OMediaInput

import { useEffect, useRef, useState } from 'react'
import type { Editor } from '@tiptap/core'
import { arrayToBase64, encryptText } from '@yiitap/core'
import { getEncryptionMeta } from '@yiitap/extension-encrypted'
import { OBtn } from '../../ui/OBtn'
import { OIcon } from '../../ui/OIcon'
import { OTextarea, type OTextareaHandle } from '../../ui/OTextarea'
import useI18n from '../../../hooks/useI18n'
import useEditorRefresh from '../../../hooks/useEditorRefresh'
import { MasterKeys } from '../../../hooks/useEncryption'
import { cx } from '../../../utils'
import './Content.scss'

export interface OEncryptedFormContentProps {
  editor?: Editor
  className?: string
  onConfirm?: (obj: any) => void
}

export function Content({
  editor,
  className,
  onConfirm: onConfirmProp,
}: OEncryptedFormContentProps) {
  const { tr } = useI18n()
  // Re-render when editor state changes (Vue's reactive editor.state)
  useEditorRefresh(editor)

  const inputRef = useRef<OTextareaHandle>(null)
  const [inputStatus, setInputStatus] = useState('')
  const [value, setValue] = useState('')

  const meta = editor?.state ? getEncryptionMeta(editor.state) : null

  const masterKey = meta?.salt
    ? (MasterKeys.get(arrayToBase64(meta.salt as number[])) ?? null)
    : null

  const passwordReady = !!meta?.ciphertext

  function validate() {
    if (value) {
      setInputStatus('')
      return true
    } else {
      setInputStatus('error')
      return false
    }
  }

  async function onConfirm() {
    if (!validate()) return

    const obj = await encryptText(value, masterKey as CryptoKey)
    onConfirmProp?.(obj)
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      inputRef.current?.focus()
    }, 100)
    return () => clearTimeout(timer)
  }, [])

  return (
    <section className={cx('o-encrypted-content', className)}>
      <section className="o-form o-fields">
        <OTextarea
          ref={inputRef}
          value={value}
          onChange={setValue}
          placeholder={tr('label.content')}
          className={cx(inputStatus)}
          clearable
          prefix={<OIcon name="shield" className="o-tips" />}
        />
      </section>
      <footer className="actions">
        <OBtn type="info" disabled={!passwordReady} onClick={() => onConfirm()}>
          {tr('label.ok')}
        </OBtn>
      </footer>
    </section>
  )
}

Content.displayName = 'Content'

export default Content

import { useEffect, useRef, useState } from 'react'
import type { Editor } from '@tiptap/core'
import {
  arrayToBase64,
  verifyMasterPassword,
  type MasterPasswordMeta,
} from '@yiitap/core'
import { getEncryptionMeta } from '@yiitap/extension-encrypted'
import { OBtn } from '../../ui/OBtn'
import { OIcon } from '../../ui/OIcon'
import { OIconLabel } from '../../ui/OIconLabel'
import { OInput, type OInputHandle } from '../../ui/OInput'
import useI18n from '../../../hooks/useI18n'
import useEditorRefresh from '../../../hooks/useEditorRefresh'
import { MasterKeys } from '../../../hooks/useEncryption'
import { cx } from '@yiitap/shared'
import './Verifier.scss'

export interface OEncryptedFormVerifierProps {
  editor?: Editor
  className?: string
  onNext?: (name: string) => void
}

export function Verifier({
  editor,
  className,
  onNext,
}: OEncryptedFormVerifierProps) {
  const { tr } = useI18n()
  // Re-render when editor state changes (Vue's reactive editor.state)
  useEditorRefresh(editor)

  const inputRef = useRef<OInputHandle>(null)
  const [password, setPassword] = useState('')
  const [error, setError] = useState<Indexable>({})

  const meta = editor?.state ? getEncryptionMeta(editor.state) : null

  function setMasterKey(value: CryptoKey) {
    if (editor && meta?.salt) {
      const id = arrayToBase64(meta.salt as number[])
      MasterKeys.set(id, value)
    }
  }

  async function onConfirm() {
    if (!validate()) return

    try {
      if (!meta) {
        setError({ error: true, message: '无加密元数据' })
        return
      }

      const attrs = meta as unknown as MasterPasswordMeta
      const result = await verifyMasterPassword(password, attrs)
      if (result.ok) {
        setMasterKey(result.key)
        onNext?.('content')
      } else {
        setError({
          error: true,
          message: 'Incorrect password or tampered ciphertext/IV',
        })
      }
    } catch (err) {
      setError({
        error: true,
        message: (err as any).message,
      })
    }
  }

  function validate() {
    setError({})
    if (!password) {
      setError({
        error: true,
        message: 'Required',
      })
      return false
    } else {
      setError({})
    }

    return true
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      inputRef.current?.focus()
    }, 100)
    return () => clearTimeout(timer)
  }, [])

  return (
    <section className={cx('o-encrypted-verifier', className)}>
      <form
        className="o-fields o-form"
        onSubmit={(e) => {
          e.preventDefault()
          onConfirm()
        }}
      >
        <OInput
          ref={inputRef}
          value={password}
          onChange={setPassword}
          placeholder={tr('label.encrypted.password')}
          type="password"
          autocomplete="new-password"
          className={cx({ error: error.error })}
          clearable
          prefix={<OIcon name="lock" className="o-tips" />}
          bottom={
            error.message ? (
              <span className="o-text-error">{error.message}</span>
            ) : meta?.tips ? (
              <div>
                <OIconLabel
                  icon="info"
                  label={meta.tips}
                  className="o-tips"
                  iconClass="small"
                />
              </div>
            ) : null
          }
        />
      </form>
      <footer className="actions">
        <OBtn type="info" onClick={() => onConfirm()}>
          {tr('label.next')}
        </OBtn>
      </footer>
    </section>
  )
}

Verifier.displayName = 'Verifier'

export default Verifier

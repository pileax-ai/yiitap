import { useEffect, useRef, useState } from 'react'
import type { Editor } from '@tiptap/core'
import {
  arrayToBase64,
  setupMasterPassword,
  CurrentEncryptionVersion,
} from '@yiitap/core'
import { OBtn } from '../../ui/OBtn'
import { OIcon } from '../../ui/OIcon'
import { OInput, type OInputHandle } from '../../ui/OInput'
import useI18n from '../../../hooks/useI18n'
import { MasterKeys } from '../../../hooks/useEncryption'
import { cx } from '@yiitap/shared'
import './Password.scss'

interface FieldError {
  error: boolean
  message: string
}

interface PasswordErrors {
  password: FieldError
  rePassword: FieldError
}

function emptyErrors(): PasswordErrors {
  return {
    password: { error: false, message: '' },
    rePassword: { error: false, message: '' },
  }
}

export interface OEncryptedFormPasswordProps {
  editor?: Editor
  val?: string
  className?: string
  onNext?: (name: string) => void
}

export function Password({
  editor,
  val = '',
  className,
  onNext,
}: OEncryptedFormPasswordProps) {
  const { tr } = useI18n()
  const inputRef = useRef<OInputHandle>(null)
  const [password, setPassword] = useState('')
  const [rePassword, setRePassword] = useState('')
  const [tips, setTips] = useState('')
  const [error, setError] = useState<PasswordErrors>(emptyErrors())

  async function onConfirm() {
    if (!validate() || !editor) return

    const { version, salt, ciphertext, iv, key } = await setupMasterPassword(
      CurrentEncryptionVersion,
      password
    )

    editor
      .chain()
      .focus()
      .setEncryptionMeta({
        version,
        tips: tips,
        salt,
        ciphertext,
        iv,
      })
      .run()
    const id = arrayToBase64(salt)
    MasterKeys.set(id, key)

    onNext?.('content')
  }

  function validate(): boolean {
    const newError = emptyErrors()

    if (!password) {
      newError.password = { error: true, message: 'Required' }
      setError(newError)
      return false
    }

    if (!rePassword) {
      newError.rePassword = { error: true, message: 'Required' }
      setError(newError)
      return false
    }

    if (password !== rePassword) {
      newError.rePassword = { error: true, message: 'Password not match' }
      setError(newError)
      return false
    }

    setError(newError)
    return true
  }

  useEffect(() => {
    setPassword(val)

    const timer = setTimeout(() => {
      inputRef.current?.focus()
    }, 100)
    return () => clearTimeout(timer)
  }, [])

  return (
    <section className={cx('o-media-link', className)}>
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
          className={cx({ error: error.password?.error })}
          clearable
          prefix={<OIcon name="lock" className="o-tips" />}
        />
        <OInput
          value={rePassword}
          onChange={setRePassword}
          placeholder={tr('label.encrypted.rePassword')}
          type="password"
          autocomplete="re-password"
          className={cx({ error: error.rePassword?.error })}
          clearable
          prefix={<OIcon name="lock" className="o-tips" />}
        />
        <OInput
          value={tips}
          onChange={setTips}
          placeholder={tr('label.encrypted.passwordTips')}
          clearable
          prefix={<OIcon name="info" className="o-tips" />}
        />
      </form>
      <footer className="actions">
        <OBtn
          type="info"
          onClick={(e) => {
            e.stopPropagation()
            onConfirm()
          }}
        >
          {tr('label.next')}
        </OBtn>
      </footer>
    </section>
  )
}

Password.displayName = 'Password'

export default Password

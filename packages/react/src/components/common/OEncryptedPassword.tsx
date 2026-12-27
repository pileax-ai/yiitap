import { useEffect, useRef, useState } from 'react'
import type { Editor } from '@tiptap/core'
import {
  arrayToBase64,
  setupMasterPassword,
  CurrentEncryptionVersion,
  type MasterPasswordMeta,
  verifyMasterPassword,
} from '@yiitap/core'
import {
  getEncryptionMeta,
  changeMasterPassword,
} from '@yiitap/extension-encrypted'
import { OBtn } from '../ui/OBtn'
import { OIcon } from '../ui/OIcon'
import { OInput, type OInputHandle } from '../ui/OInput'
import useI18n from '../../hooks/useI18n'
import useEditorRefresh from '../../hooks/useEditorRefresh'
import { MasterKeys } from '../../hooks/useEncryption'
import { cx } from '@yiitap/shared'
import './OEncryptedPassword.scss'

interface FieldError {
  error: boolean
  message: string
}

interface EncryptedPasswordErrors {
  oldPassword: FieldError
  password: FieldError
  rePassword: FieldError
}

export interface OEncryptedPasswordProps {
  editor?: Editor
  className?: string
  onConfirm?: () => void
}

function emptyErrors(): EncryptedPasswordErrors {
  return {
    oldPassword: { error: false, message: '' },
    password: { error: false, message: '' },
    rePassword: { error: false, message: '' },
  }
}

export function OEncryptedPassword({
  editor,
  className,
  onConfirm: onConfirmProp,
}: OEncryptedPasswordProps) {
  const { tr } = useI18n()
  // Re-render when editor state changes (Vue's reactive editor.state)
  useEditorRefresh(editor)

  const inputRef = useRef<OInputHandle>(null)
  const [loading, setLoading] = useState(false)
  const [oldPassword, setOldPassword] = useState('')
  const [password, setPassword] = useState('')
  const [rePassword, setRePassword] = useState('')
  const [tips, setTips] = useState('')
  const [error, setError] = useState<EncryptedPasswordErrors>(emptyErrors())

  const meta = editor?.state ? getEncryptionMeta(editor.state) : null

  async function verify() {
    if (!oldPassword) {
      setError((prev) => ({
        ...prev,
        oldPassword: { error: true, message: 'Required' },
      }))
      return false
    }

    try {
      if (!meta) {
        setError((prev) => ({
          ...prev,
          oldPassword: { error: true, message: '无加密元数据' },
        }))
        return false
      }

      const attrs = meta as unknown as MasterPasswordMeta
      const result = await verifyMasterPassword(oldPassword, attrs)
      if (result.ok) {
        return true
      } else {
        setError((prev) => ({
          ...prev,
          oldPassword: {
            error: true,
            message: 'Incorrect password or tampered ciphertext/IV',
          },
        }))
        return false
      }
    } catch (err) {
      setError((prev) => ({
        ...prev,
        oldPassword: { error: true, message: (err as any).message },
      }))
    }
    return false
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

  async function onConfirm() {
    if (!(await verify())) return
    if (!validate()) return

    setLoading(true)
    const { salt, key } = await setupMasterPassword(
      CurrentEncryptionVersion,
      password
    )

    // Change master password
    try {
      await changeMasterPassword(
        editor as Editor,
        CurrentEncryptionVersion,
        oldPassword,
        password,
        tips
      )
    } catch (err) {
      console.error(err)
    }

    // Update master key
    const oldId = arrayToBase64(meta.salt as number[])
    const id = arrayToBase64(salt)
    MasterKeys.delete(oldId)
    MasterKeys.set(id, key)

    // Reset
    reset()
    setLoading(false)

    onConfirmProp?.()
  }

  function reset() {
    setOldPassword('')
    setPassword('')
    setRePassword('')
    setTips('')
    setError(emptyErrors())
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      inputRef.current?.focus()
    }, 100)
    return () => clearTimeout(timer)
  }, [])

  return (
    <section className={cx('o-encrypted-password', className)}>
      <header className="tab-container">
        <div className="tabs">{tr('label.encrypted.changePassword')}</div>
        <div>
          <div className="type">{tr('label.encrypted.encryption')}</div>
        </div>
      </header>

      <section className="tab-panels">
        <form
          className="o-fields o-form"
          onSubmit={(e) => {
            e.preventDefault()
            onConfirm()
          }}
        >
          <OInput
            ref={inputRef}
            value={oldPassword}
            onChange={setOldPassword}
            placeholder={tr('label.encrypted.oldPassword')}
            errorMessage={error?.oldPassword.message}
            type="password"
            autocomplete="old-password"
            className={cx({ error: error.oldPassword?.error })}
            clearable
            prefix={<OIcon name="lock" className="o-tips" />}
            bottom={
              meta?.tips ? <span className="o-tips">{meta.tips}</span> : null
            }
          />

          <section className="new-password-container">
            <div className="o-tips">{tr('label.encrypted.newPassword')}</div>
            <OInput
              value={password}
              onChange={setPassword}
              placeholder={tr('label.encrypted.password')}
              errorMessage={error?.password.message}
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
              errorMessage={error?.rePassword.message}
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
          </section>
        </form>
      </section>
      <footer className="actions">
        <OBtn
          type="info"
          loading={loading}
          onClick={(e) => {
            e.stopPropagation()
            onConfirm()
          }}
        >
          {tr('label.ok')}
        </OBtn>
      </footer>
    </section>
  )
}

OEncryptedPassword.displayName = 'OEncryptedPassword'

export default OEncryptedPassword

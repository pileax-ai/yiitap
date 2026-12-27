import { useRef, useState } from 'react'
import type { ReactNodeViewProps } from '@tiptap/react'
import {
  arrayToBase64,
  verifyMasterPassword,
  decryptText,
  type MasterPasswordMeta,
} from '@yiitap/core'
import { getEncryptionMeta } from '@yiitap/extension-encrypted'
import { OPopover, type OPopoverHandle } from '../../../components/ui/OPopover'
import { OBlockToolbar } from '../../../components/common/OBlockToolbar'
import { OCopyBtn } from '../../../components/common/OCopyBtn'
import { OMenubarBtn } from '../../../components/common/OMenubarBtn'
import { OIcon } from '../../../components/ui/OIcon'
import { OIconLabel } from '../../../components/ui/OIconLabel'
import { OInput, type OInputHandle } from '../../../components/ui/OInput'
import useI18n from '../../../hooks/useI18n'
import { MasterKeys } from '../../../hooks/useEncryption'
import useEditorRefresh from '../../../hooks/useEditorRefresh'
import { cx } from '@yiitap/shared'
import './toolbar.scss'

export interface ToolbarProps extends Partial<ReactNodeViewProps> {
  decrypted?: boolean
  revealed?: boolean
  text?: string
  trigger?: string
  onAction?: (action: Indexable) => void
  onShowChange?: (show: boolean) => void
  [key: string]: any
}

export function Toolbar(props: ToolbarProps) {
  const {
    editor,
    node,
    decrypted = false,
    revealed = false,
    text = '',
    onAction: onActionProp,
  } = props
  const { tr } = useI18n()
  useEditorRefresh(editor)

  const popoverRef = useRef<OPopoverHandle>(null)
  const inputRef = useRef<OInputHandle>(null)
  const verifySourceRef = useRef('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<Indexable>({
    error: false,
    message: '',
  })

  const meta = editor?.state ? getEncryptionMeta(editor.state) : null

  function getMasterKey() {
    const currentMeta = editor?.state ? getEncryptionMeta(editor.state) : null
    if (currentMeta?.salt) {
      const id = arrayToBase64(currentMeta.salt)
      return MasterKeys.get(id) ?? null
    } else {
      return null
    }
  }

  function setMasterKey(value: CryptoKey) {
    const currentMeta = editor?.state ? getEncryptionMeta(editor.state) : null
    if (editor && currentMeta?.salt) {
      const id = arrayToBase64(currentMeta.salt)
      MasterKeys.set(id, value)
    }
  }

  function onShowPopover(source = '') {
    verifySourceRef.current = source
    popoverRef.current?.setShow(true)
    setTimeout(() => {
      inputRef.current?.focus()
    }, 100)
  }

  async function onVerify() {
    try {
      if (!meta) {
        return
      }
      const attrs = meta as unknown as MasterPasswordMeta
      const result = await verifyMasterPassword(password, attrs)
      if (result.ok) {
        setMasterKey(result.key)
        onDecrypt(verifySourceRef.current)
        onReset()
      } else {
        setError({
          error: true,
          message: 'Incorrect password or tampered ciphertext/IV',
        })
      }
    } catch (err: any) {
      setError({
        error: true,
        message: err.message,
      })
    }
  }

  async function onDecrypt(source: string) {
    if (!getMasterKey()) {
      onShowPopover(source)
      return
    }

    if (decrypted) {
      onActionProp?.({
        value: source,
      })
      return
    }

    try {
      const attrs = node?.attrs || {}
      const text = await decryptText(
        attrs.ciphertext,
        attrs.iv,
        getMasterKey() as CryptoKey
      )
      onActionProp?.({
        value: source,
        decrypted: true,
        text,
      })
      popoverRef.current?.setShow(false)
    } catch (err) {
      setError({ error: false, message: tr('label.encryted.errorDecrypt') })
      onShowPopover(source)
    }
  }

  function onAction(item: Indexable) {
    onActionProp?.(item)
    popoverRef.current?.setShow(false)
  }

  function onReset() {
    setError({})
    setPassword('')
  }

  return (
    <OPopover
      ref={popoverRef}
      placement="bottom-end"
      triggerMode="manual"
      className="o-encrypted-block-toolbar"
      tippyClass="o-encrypted-block-toolbar-popover"
      offset={[0, 46]}
      arrow={false}
      onShowChange={(show) => onActionProp?.({ value: 'show', show })}
      trigger={
        <OBlockToolbar {...props} onAction={onAction}>
          <OMenubarBtn
            icon={revealed ? 'visibility_off' : 'visibility'}
            tooltip={tr('label.encrypted.reveal')}
            onClick={() => onDecrypt('reveal')}
          />
          <OMenubarBtn
            icon="crop_free"
            tooltip={tr('label.preview')}
            onClick={() => onDecrypt('preview')}
          />
          {decrypted && <OCopyBtn text={text} />}
        </OBlockToolbar>
      }
    >
      <OInput
        ref={inputRef}
        value={password}
        onChange={setPassword}
        type="password"
        placeholder={tr('label.encrypted.password')}
        className={cx({ error: error.error })}
        clearable
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            onVerify()
          }
        }}
        onClear={() => setError({})}
        prefix={<OIcon name="password" className="o-tips" />}
        suffix={
          password ? (
            <OIcon
              name="keyboard_return"
              className="clear o-tips"
              onClick={() => onVerify()}
            />
          ) : null
        }
        bottom={
          <>
            {error.message ? (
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
            ) : null}
          </>
        }
      />
    </OPopover>
  )
}

Toolbar.displayName = 'EncryptedBlockToolbar'

export default Toolbar

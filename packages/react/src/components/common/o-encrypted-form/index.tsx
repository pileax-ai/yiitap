import { useEffect, useState } from 'react'
import type { Editor } from '@tiptap/core'
import { arrayToBase64 } from '@yiitap/core'
import { getEncryptionMeta } from '@yiitap/extension-encrypted'
import Content from './Content'
import Password from './Password'
import Verifier from './Verifier'
import useI18n from '../../../hooks/useI18n'
import useEditorRefresh from '../../../hooks/useEditorRefresh'
import { MasterKeys } from '../../../hooks/useEncryption'
import { cx } from '@yiitap/shared'
import './index.scss'

export interface OEncryptedFormProps {
  editor?: Editor
  className?: string
  onConfirm?: (tab: string, value: any) => void
}

export function OEncryptedForm({
  editor,
  className,
  onConfirm: onConfirmProp,
}: OEncryptedFormProps) {
  const [currentTab, setCurrentTab] = useState('content')
  const { tr } = useI18n()
  // Re-render when editor state changes (Vue's reactive editor.state)
  useEditorRefresh(editor)

  const meta = editor?.state ? getEncryptionMeta(editor.state) : null

  const passwordReady = !!meta?.ciphertext

  const verified = meta?.salt
    ? !!(MasterKeys.get(arrayToBase64(meta.salt as number[])) ?? null)
    : false

  const tabs = [
    {
      label: tr('label.encrypted.masterPassword'),
      value: 'password',
      show: !passwordReady,
    },
    {
      label: tr('label.encrypted.verify'),
      value: 'verifier',
      show: passwordReady && !verified,
    },
    {
      label: tr('label.content'),
      value: 'content',
      show: true,
    },
  ]

  function onConfirm(val: any) {
    onConfirmProp?.(currentTab, val)
  }

  function onNext(name: string) {
    setCurrentTab(name)
  }

  useEffect(() => {
    setCurrentTab(
      passwordReady ? (verified ? 'content' : 'verifier') : 'password'
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [verified])

  return (
    <section className={cx('o-encrypted-form', className)}>
      <header className="tab-container">
        <div className="tabs">
          {tabs.map((item, index) =>
            item.show ? (
              <div
                key={index}
                className={cx('tab', { active: item.value === currentTab })}
              >
                {item.label}
              </div>
            ) : null
          )}
        </div>
        <div>
          <div className="type">{tr('label.encrypted.encryption')}</div>
        </div>
      </header>

      <section className="tab-panels">
        {currentTab === 'password' && (
          <div className="tab-panel">
            <Password editor={editor} onNext={onNext} />
          </div>
        )}
        {currentTab === 'verifier' && (
          <div className="tab-panel">
            <Verifier editor={editor} onNext={onNext} />
          </div>
        )}
        {currentTab === 'content' && (
          <div className="tab-panel">
            <Content editor={editor} onConfirm={onConfirm} />
          </div>
        )}
      </section>
    </section>
  )
}

OEncryptedForm.displayName = 'OEncryptedForm'

export default OEncryptedForm

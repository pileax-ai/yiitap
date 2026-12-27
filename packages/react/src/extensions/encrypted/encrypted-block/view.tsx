import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { NodeViewWrapper, type ReactNodeViewProps } from '@tiptap/react'
import { arrayToBase64, encryptText } from '@yiitap/core'
import { getEncryptionMeta } from '@yiitap/extension-encrypted'
import useI18n from '../../../hooks/useI18n'
import useTiptap from '../../../hooks/useTiptap'
import { MasterKeys } from '../../../hooks/useEncryption'
import useEditorRefresh from '../../../hooks/useEditorRefresh'
import { OBlockMenu } from '../../../components/common/OBlockMenu'
import { OBlockPlaceholder } from '../../../components/common/OBlockPlaceholder'
import { OBlockPopover } from '../../../components/common/OBlockPopover'
import { OContextMenu } from '../../../components/common/OContextMenu'
import { ODialog } from '../../../components/ui/ODialog'
import { OEncryptedForm } from '../../../components/common/o-encrypted-form'
import { OEncryptedPassword } from '../../../components/common/OEncryptedPassword'
import { OIconLabel } from '../../../components/ui/OIconLabel'
import { OTextarea } from '../../../components/ui/OTextarea'
import Toolbar from './toolbar'
import type { DialogOption } from '../../../types/types'
import { cx } from '../../../utils'
import './view.scss'

export function View(props: ReactNodeViewProps) {
  const { editor, node, updateAttributes } = props
  useEditorRefresh(editor)

  const { tr } = useI18n()
  const { isEditable } = useTiptap()

  const [showContextMenu, setShowContextMenu] = useState(false)
  const [mouseEvent, setMouseEvent] = useState<any>({})
  const [popoverView, setPopoverView] = useState('form')
  const [showPopover, setShowPopover] = useState(false)
  const [toolbarShown, setToolbarShown] = useState(false)
  const [decrypted, setDecrypted] = useState(false)
  const [decryptedText, setDecryptedText] = useState('')
  const [text, setText] = useState('')
  const [revealed, setRevealed] = useState(false)
  const [savingIcon, setSavingIcon] = useState('')

  const [dialogOptions, setDialogOptions] = useState<DialogOption>({
    show: false,
    fullscreen: false,
  })

  const ciphertext = node.attrs.ciphertext

  const meta = getEncryptionMeta(editor.state)

  const revealIcon = savingIcon || (revealed ? 'lock_open' : 'lock')

  function getMasterKey() {
    const currentMeta = getEncryptionMeta(editor.state)
    if (currentMeta?.salt) {
      const id = arrayToBase64(currentMeta.salt)
      return MasterKeys.get(id) ?? null
    } else {
      return null
    }
  }

  function onAction(action: Indexable) {
    setShowContextMenu(false)
    switch (action.value) {
      case 'encrypted_password':
        setPopoverView('password')
        setShowPopover(true)
        break
      case 'preview':
        setDialogOptions((prev) => ({ ...prev, show: true }))
        break
      case 'replace':
        onShowPopover(true)
        break
      case 'reveal':
        setRevealed((value) => !value)
        break
      case 'show':
        setToolbarShown(action.show)
        break
    }

    if (action.decrypted) {
      setDecrypted(true)
      setDecryptedText(action.text)
      setText(action.text)
    }
  }

  function onClick() {
    if (!ciphertext) {
      onShowPopover(true)
    }
  }

  function onContextMenu(e: MouseEvent) {
    setShowContextMenu(true)
    setMouseEvent(e)
  }

  function onSave(name: string, value: Indexable) {
    setSavingIcon('done')
    updateAttributes({
      ciphertext: value.ciphertext,
      iv: value.iv,
    })
    onShowPopover(false)

    setTimeout(() => {
      setSavingIcon('')
    }, 1000)
  }

  async function onSaving() {
    if (text !== decryptedText) {
      if (text) {
        const obj = await encryptText(text, getMasterKey() as CryptoKey)
        onSave('saving', obj)
      } else {
        onSave('saving', { ciphertext: '', iv: [] })
      }
      setDecryptedText(text)
    }
  }

  function onShowPopover(value: boolean) {
    setShowPopover(value)
  }

  const prevMeta = useRef(meta)
  useEffect(() => {
    if (prevMeta.current === meta) return
    prevMeta.current = meta
    // Reset
    setDecrypted(false)
    setDecryptedText('')
    setText('')
    setRevealed(false)
    setSavingIcon('')
  }, [meta])

  useEffect(() => {
    onShowPopover(ciphertext === '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <NodeViewWrapper
      as="div"
      className={cx(
        'o-node-view',
        'o-encrypted-block-view',
        'has-toolbar',
        {
          'show-toolbar': toolbarShown,
          readonly: !editor?.isEditable,
          init: !ciphertext,
        }
      )}
      data-id={node?.attrs?.id}
      onContextMenu={(e) => {
        e.preventDefault()
        onContextMenu(e)
      }}
      onClick={() => onClick()}
    >
      <OBlockPopover
        show={showPopover}
        onShowChange={setShowPopover}
        placement="bottom"
        trigger={
          !ciphertext ? (
            <OBlockPlaceholder
              icon="lock"
              placeholder={tr('label.encrypted.blockEmpty')}
            />
          ) : (
            <div className="encrypted-block-container">
              <Toolbar
                {...props}
                decrypted={decrypted}
                revealed={revealed}
                text={decryptedText}
                onAction={onAction}
              />

              <OBlockPlaceholder icon={revealIcon} autogrow={revealed}>
                {revealed ? (
                  <OTextarea
                    value={text}
                    onChange={setText}
                    readonly={!isEditable}
                    onBlur={onSaving}
                  />
                ) : (
                  tr('label.encrypted.content')
                )}
              </OBlockPlaceholder>
            </div>
          )
        }
        popoverContent={
          popoverView === 'password' ? (
            <OEncryptedPassword
              editor={editor}
              onConfirm={() => onShowPopover(false)}
            />
          ) : (
            <OEncryptedForm
              editor={editor}
              onConfirm={(name, value) => onSave(name, value)}
            />
          )
        }
      />

      <OContextMenu
        show={showContextMenu}
        onShowChange={setShowContextMenu}
        event={mouseEvent}
      >
        <OBlockMenu {...props} onAction={onAction} />
      </OContextMenu>

      <ODialog
        show={dialogOptions.show}
        onShowChange={(show) =>
          setDialogOptions((prev) => ({ ...prev, show }))
        }
        fullscreen={dialogOptions.fullscreen}
        title={tr('editor.encryptedBlock')}
        dialogClass="encrypted-block-dialog small"
      >
        <div className="encrypted-block-container">
          <header>
            <OIconLabel
              icon="shield"
              label={tr('label.content')}
              className="o-tips"
            />
          </header>
          <OTextarea value={text} onChange={setText} onBlur={onSaving} />
        </div>
      </ODialog>
    </NodeViewWrapper>
  )
}

View.displayName = 'EncryptedBlockView'

export default View

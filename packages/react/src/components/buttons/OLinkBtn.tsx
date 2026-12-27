import { useRef, useState } from 'react'
import type { Editor } from '@tiptap/core'
import { cx } from '@yiitap/shared'
import useI18n from '../../hooks/useI18n'
import useTiptap from '../../hooks/useTiptap'
import useEditorRefresh from '../../hooks/useEditorRefresh'
import { OCommandBtn } from '../common/OCommandBtn'
import { OMetaInput } from '../common/OMetaInput'
import { OCheckbox } from '../ui/OCheckbox'
import { OPopover, type OPopoverHandle } from '../ui/OPopover'
import './OLinkBtn.scss'

export interface OLinkBtnProps {
  editor?: Editor
  className?: string
}

export function OLinkBtn({ editor, className }: OLinkBtnProps) {
  const { tr } = useI18n()
  const { run } = useTiptap()
  useEditorRefresh(editor)
  const popoverRef = useRef<OPopoverHandle>(null)
  const [showPopover, setShowPopover] = useState(false)
  const [href, setHref] = useState('')
  const [openInNewTab, setOpenInNewTab] = useState(true)

  function onShow() {
    setHref('')
    setOpenInNewTab(true)

    const linkOptions = editor?.getAttributes('link')
    if (linkOptions?.href) {
      setHref(linkOptions.href)
      setOpenInNewTab(linkOptions.target === '_blank')
    }
  }

  function onCancel() {
    popoverRef.current?.setShow(false)
  }

  function onConfirm(value: string) {
    if (value) {
      run(editor as Editor, 'linkSet', {
        href: value,
        target: openInNewTab ? '_blank' : '',
      })
    } else {
      run(editor as Editor, 'linkUnset')
    }
    popoverRef.current?.setShow(false)
  }

  return (
    <OPopover
      ref={popoverRef}
      className={cx('o-simple-command-btn', className)}
      placement="bottom"
      triggerMode="click"
      arrow
      onShowChange={(show) => {
        onShow()
        setShowPopover(show)
      }}
      trigger={
        <OCommandBtn
          icon="link"
          contentClass={{ 'is-active': editor?.isActive('link') }}
          tooltip={tr('editor.hyperlink')}
        />
      }
    >
      {showPopover && (
        <OMetaInput
          title={tr('editor.hyperlink')}
          val={href}
          icon="link"
          onCancel={onCancel}
          onConfirm={onConfirm}
          headerRight={
            <OCheckbox
              value={openInNewTab}
              label={tr('link.openInNewTab')}
              onChange={setOpenInNewTab}
            />
          }
        />
      )}
    </OPopover>
  )
}

OLinkBtn.displayName = 'OLinkBtn'

export default OLinkBtn

import { useRef, useState } from 'react'
import type { Editor } from '@tiptap/core'
import { cx } from '../../utils'
import useI18n from '../../hooks/useI18n'
import useTiptap from '../../hooks/useTiptap'
import { OCommandBtn } from '../common/OCommandBtn'
import { OMetaInput } from '../common/OMetaInput'
import { OCheckbox } from '../ui/OCheckbox'
import { OPopover, type OPopoverHandle } from '../ui/OPopover'
import './OLinkEditBtn.scss'

export interface OLinkEditBtnProps {
  editor: Editor
  className?: string
}

export function OLinkEditBtn({ editor, className }: OLinkEditBtnProps) {
  const { tr } = useI18n()
  const { run } = useTiptap()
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
      run(editor, 'linkSet', {
        href: value,
        target: openInNewTab ? '_blank' : '',
      })
    } else {
      run(editor, 'linkUnset')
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
        <OCommandBtn icon="edit" tooltip={tr('link.edit')} />
      }
    >
      {showPopover && (
        <OMetaInput
          title={tr('link.edit')}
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

OLinkEditBtn.displayName = 'OLinkEditBtn'

export default OLinkEditBtn

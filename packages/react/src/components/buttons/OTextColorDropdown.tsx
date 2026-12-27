import { useEffect, useRef, useState } from 'react'
import type { Editor } from '@tiptap/core'
import { cx } from '@yiitap/shared'
import useI18n from '../../hooks/useI18n'
import useTiptap from '../../hooks/useTiptap'
import useEditorRefresh from '../../hooks/useEditorRefresh'
import { OCommandBtn } from '../common/OCommandBtn'
import { OTextColorBoard } from '../common/OTextColorBoard'
import { OIcon } from '../ui/OIcon'
import { OPopover, type OPopoverHandle } from '../ui/OPopover'
import './OTextColorDropdown.scss'

export interface OTextColorDropdownProps {
  editor?: any
  className?: string
}

export function OTextColorDropdown({
  editor,
  className,
}: OTextColorDropdownProps) {
  const { tr } = useI18n()
  const { run } = useTiptap()
  useEditorRefresh(editor)
  const popoverRef = useRef<OPopoverHandle>(null)
  const [foreColor, setForeColor] = useState('')
  const [backColor, setBackColor] = useState('')

  useEffect(() => {
    setForeColor(localStorage.getItem('yiitap.text-color.fore') || '')
    setBackColor(localStorage.getItem('yiitap.text-color.back') || '')
  }, [])

  function onSelect(options: Indexable) {
    if (options.name === 'color') {
      setForeColor(options.value)
      localStorage.setItem('yiitap.text-color.fore', options.value)
    } else if (options.name === 'backColor') {
      setBackColor(options.value)
      localStorage.setItem('yiitap.text-color.back', options.value)
    }

    popoverRef.current?.setShow(false)
    run(editor as Editor, options.name, {
      color: options.value,
    })
  }

  return (
    <OPopover
      ref={popoverRef}
      className={cx('o-simple-command-btn', className)}
      triggerMode="click"
      trigger={
        <OCommandBtn
          icon="format_text"
          contentClass="o-text-color-dropdown dropdown"
          tooltip={tr('editor.textColor')}
        >
          <OIcon name="arrow_drop_down" className="arrow" />
        </OCommandBtn>
      }
    >
      <OTextColorBoard
        foreColor={foreColor}
        backColor={backColor}
        activeColor={editor?.getAttributes('textStyle')?.color}
        onSelect={onSelect}
      />
    </OPopover>
  )
}

OTextColorDropdown.displayName = 'OTextColorDropdown'

export default OTextColorDropdown

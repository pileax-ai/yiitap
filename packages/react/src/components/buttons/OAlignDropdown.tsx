import { useRef } from 'react'
import type { Editor } from '@tiptap/core'
import { cx } from '@yiitap/shared'
import useI18n from '../../hooks/useI18n'
import useTiptap from '../../hooks/useTiptap'
import useEditorRefresh from '../../hooks/useEditorRefresh'
import { OCommandBtn } from '../common/OCommandBtn'
import { OIcon } from '../ui/OIcon'
import { OList } from '../ui/OList'
import { OListItem } from '../ui/OListItem'
import { OPopover, type OPopoverHandle } from '../ui/OPopover'
import './OAlignDropdown.scss'

export interface OAlignDropdownProps {
  editor?: any
  placement?: string
  trigger?: string
  className?: string
}

export function OAlignDropdown({
  editor,
  placement = 'bottom-start',
  trigger = 'click',
  className,
}: OAlignDropdownProps) {
  const { tr } = useI18n()
  const { run } = useTiptap()
  useEditorRefresh(editor)
  const popoverRef = useRef<OPopoverHandle>(null)

  const options = [
    { label: tr('editor.left'), value: 'left', icon: 'format_align_left' },
    {
      label: tr('editor.center'),
      value: 'center',
      icon: 'format_align_center',
    },
    { label: tr('editor.right'), value: 'right', icon: 'format_align_right' },
    {
      label: tr('editor.justify'),
      value: 'justify',
      icon: 'format_align_justify',
    },
  ]

  function onSelect(value: string) {
    popoverRef.current?.setShow(false)
    run(editor as Editor, 'textAlign', {
      textAlign: value,
    })
  }

  return (
    <OPopover
      ref={popoverRef}
      className={cx('o-simple-command-btn', className)}
      contentClass="dropdown"
      placement={placement}
      triggerMode={trigger}
      trigger={
        <OCommandBtn
          icon="format_align_center"
          contentClass="o-align-dropdown dropdown"
          tooltip={tr('editor.align')}
        >
          <OIcon name="arrow_drop_down" className="arrow" />
        </OCommandBtn>
      }
    >
      <OList hoverable clickable>
        {options.map((item, index) => {
          const active = editor?.isActive({ textAlign: item.value })
          return (
            <OListItem
              key={index}
              className={cx({ 'is-active': active })}
              onClick={() => onSelect(item.value)}
              prefix={<OIcon name={item.icon} />}
              suffix={active ? <OIcon name="done" small /> : null}
            >
              {item.label}
            </OListItem>
          )
        })}
      </OList>
    </OPopover>
  )
}

OAlignDropdown.displayName = 'OAlignDropdown'

export default OAlignDropdown

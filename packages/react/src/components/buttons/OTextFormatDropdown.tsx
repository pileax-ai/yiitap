import { Fragment, useRef } from 'react'
import type { Editor } from '@tiptap/core'
import { cx } from '@yiitap/shared'
import useI18n from '../../hooks/useI18n'
import useTiptap from '../../hooks/useTiptap'
import useEditorRefresh from '../../hooks/useEditorRefresh'
import { OCommandBtn } from '../common/OCommandBtn'
import { ODivider } from '../ui/ODivider'
import { OIcon } from '../ui/OIcon'
import { OList } from '../ui/OList'
import { OListItem } from '../ui/OListItem'
import { OPopover, type OPopoverHandle } from '../ui/OPopover'
import './OTextFormatDropdown.scss'

export interface OTextFormatDropdownProps {
  editor?: any
  className?: string
}

export function OTextFormatDropdown({
  editor,
  className,
}: OTextFormatDropdownProps) {
  const { tr } = useI18n()
  const { run } = useTiptap()
  useEditorRefresh(editor)
  const popoverRef = useRef<OPopoverHandle>(null)

  const options: Indexable[] = [
    {
      label: tr('editor.strikethrough'),
      value: 'strike',
      icon: 'format_strikethrough',
    },
    {
      label: tr('editor.underline'),
      value: 'underline',
      icon: 'format_underlined',
    },
    { label: tr('editor.code'), value: 'code', icon: 'code', separator: true },
    {
      label: tr('editor.subscript'),
      value: 'subscript',
      icon: 'subscript',
      separator: true,
    },
    {
      label: tr('editor.superscript'),
      value: 'superscript',
      icon: 'superscript',
    },
  ]

  function onSelect(value: string) {
    popoverRef.current?.setShow(false)
    run(editor as Editor, value)
  }

  return (
    <OPopover
      ref={popoverRef}
      className={cx('o-simple-command-btn', className)}
      contentClass="dropdown"
      triggerMode="click"
      trigger={
        <OCommandBtn
          icon="title"
          contentClass="o-text-format-dropdown dropdown"
          tooltip={tr('editor.textFormat')}
        >
          <OIcon name="arrow_drop_down" className="arrow" />
        </OCommandBtn>
      }
    >
      <OList hoverable clickable>
        {options.map((item, index) => {
          const active = editor?.isActive(item.value)
          return (
            <Fragment key={index}>
              {item.separator && <ODivider />}
              <OListItem
                className={cx({ 'is-active': active })}
                onClick={() => onSelect(item.value)}
                prefix={<OIcon name={item.icon} />}
                suffix={active ? <OIcon name="done" small /> : null}
              >
                {item.label}
              </OListItem>
            </Fragment>
          )
        })}
      </OList>
    </OPopover>
  )
}

OTextFormatDropdown.displayName = 'OTextFormatDropdown'

export default OTextFormatDropdown

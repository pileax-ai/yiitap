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
import './OStyleDropdown.scss'

export interface OStyleDropdownProps {
  editor?: any
  className?: string
}

export function OStyleDropdown({ editor, className }: OStyleDropdownProps) {
  const { tr } = useI18n()
  const { run } = useTiptap()
  useEditorRefresh(editor)
  const popoverRef = useRef<OPopoverHandle>(null)

  const options: Indexable[] = [
    { label: tr('editor.paragraph'), value: 'paragraph', icon: 'title' },
    {
      label: tr('editor.heading1'),
      value: 'heading',
      icon: 'format_h1',
      options: { level: 1 },
    },
    {
      label: tr('editor.heading2'),
      value: 'heading',
      icon: 'format_h2',
      options: { level: 2 },
    },
    {
      label: tr('editor.heading3'),
      value: 'heading',
      icon: 'format_h3',
      options: { level: 3 },
    },
    { label: tr('editor.taskList'), value: 'taskList', icon: 'check_box' },
    {
      label: tr('editor.bulletList'),
      value: 'bulletList',
      icon: 'format_list_bulleted',
    },
    {
      label: tr('editor.orderedList'),
      value: 'orderedList',
      icon: 'format_list_numbered',
    },
    {
      label: tr('editor.blockquote'),
      value: 'blockquote',
      icon: 'format_quote_open',
    },
    {
      label: tr('editor.removeFormat'),
      value: 'clearFormat',
      icon: 'format_clear',
      separator: true,
    },
  ]

  function isActive(item: Indexable) {
    return editor?.isActive(item.value, item.options)
  }

  function onSelect(item: Indexable) {
    popoverRef.current?.setShow(false)
    run(editor as Editor, item.value, item.options)
  }

  return (
    <OPopover
      ref={popoverRef}
      className={cx('o-simple-command-btn', className)}
      contentClass="dropdown"
      triggerMode="click"
      trigger={
        <OCommandBtn
          icon="format_paint"
          contentClass="o-style-dropdown o-command-btn dropdown"
          tooltip={tr('label.styles')}
        >
          <OIcon name="arrow_drop_down" className="arrow" />
        </OCommandBtn>
      }
    >
      <OList hoverable clickable>
        {options.map((item, index) => {
          const active = isActive(item)
          return (
            <Fragment key={index}>
              {item.separator && <ODivider />}
              <OListItem
                className={cx({ 'is-active': active })}
                onClick={() => onSelect(item)}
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

OStyleDropdown.displayName = 'OStyleDropdown'

export default OStyleDropdown

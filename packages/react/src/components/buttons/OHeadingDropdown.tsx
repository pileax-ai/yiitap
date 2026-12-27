import { Fragment, useRef } from 'react'
import type { Editor } from '@tiptap/core'
import { cx } from '../../utils'
import useI18n from '../../hooks/useI18n'
import useTiptap from '../../hooks/useTiptap'
import useEditorRefresh from '../../hooks/useEditorRefresh'
import { OCommandBtn } from '../common/OCommandBtn'
import { ODivider } from '../ui/ODivider'
import { OIcon } from '../ui/OIcon'
import { OList } from '../ui/OList'
import { OListItem } from '../ui/OListItem'
import { OPopover, type OPopoverHandle } from '../ui/OPopover'
import './OHeadingDropdown.scss'

export interface OHeadingDropdownProps {
  editor?: any
  className?: string
}

export function OHeadingDropdown({
  editor,
  className,
}: OHeadingDropdownProps) {
  const { tr } = useI18n()
  const { run } = useTiptap()
  useEditorRefresh(editor)
  const popoverRef = useRef<OPopoverHandle>(null)

  const options: Indexable[] = [
    {
      label: tr('editor.paragraph'),
      value: 'paragraph',
      level: '',
      icon: 'title',
    },
    {
      label: tr('editor.heading1'),
      value: 'heading',
      level: 1,
      icon: 'format_h1',
      separator: true,
    },
    {
      label: tr('editor.heading2'),
      value: 'heading',
      level: 2,
      icon: 'format_h2',
    },
    {
      label: tr('editor.heading3'),
      value: 'heading',
      level: 3,
      icon: 'format_h3',
    },
    {
      label: tr('editor.heading4'),
      value: 'heading',
      level: 4,
      icon: 'format_h4',
    },
    {
      label: tr('editor.heading5'),
      value: 'heading',
      level: 5,
      icon: 'format_h5',
    },
    {
      label: tr('editor.toggleHeading1'),
      value: 'toggleBlock',
      valueAlt: 'toggleBlockToggle',
      level: 1,
      icon: 'format_toggle_h1',
      separator: true,
    },
    {
      label: tr('editor.toggleHeading2'),
      value: 'toggleBlock',
      valueAlt: 'toggleBlockToggle',
      level: 2,
      icon: 'format_toggle_h2',
    },
    {
      label: tr('editor.toggleHeading3'),
      value: 'toggleBlock',
      valueAlt: 'toggleBlockToggle',
      level: 3,
      icon: 'format_toggle_h3',
    },
  ]

  function isActive(item: Indexable) {
    switch (item.value) {
      case 'heading':
        return editor?.isActive('heading', { level: item.level })
      case 'toggleBlock':
        return editor?.isActive('toggleHead', { level: item.level })
      default:
        editor?.isActive(item.value)
    }
  }

  function onSelect(item: Indexable) {
    popoverRef.current?.setShow(false)
    run(editor as Editor, item.valueAlt || item.value, {
      level: item.level,
    })
  }

  return (
    <OPopover
      ref={popoverRef}
      className={cx('o-simple-command-btn', className)}
      contentClass="dropdown"
      triggerMode="click"
      trigger={
        <OCommandBtn
          icon="format_header_pound"
          contentClass="o-heading-dropdown dropdown"
          tooltip={tr('editor.heading')}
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

OHeadingDropdown.displayName = 'OHeadingDropdown'

export default OHeadingDropdown

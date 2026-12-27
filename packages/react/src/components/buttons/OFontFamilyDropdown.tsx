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
import './OFontFamilyDropdown.scss'

export interface OFontFamilyDropdownProps {
  editor?: any
  className?: string
}

export function OFontFamilyDropdown({
  editor,
  className,
}: OFontFamilyDropdownProps) {
  const { tr } = useI18n()
  const { run } = useTiptap()
  useEditorRefresh(editor)
  const popoverRef = useRef<OPopoverHandle>(null)

  const options: Indexable[] = [
    { label: tr('editor.default'), value: 'system-ui' }, // todo
    { label: 'Arial', value: 'Arial', separator: true },
    { label: 'Arial Black', value: 'Arial Black' },
    { label: 'Georgia', value: 'Georgia' },
    { label: 'Impact', value: 'Impact' },
    { label: 'Helvetica', value: 'Helvetica' },
    { label: 'Roboto', value: 'Roboto' },
    { label: 'Tahoma', value: 'Tahoma' },
    { label: 'Times New Roman', value: 'Times New Roman' },
    { label: 'Verdana', value: 'Verdana' },
    { label: 'Courier New', value: 'Courier New', separator: true },
    { label: 'Monaco', value: 'Monaco' },
    { label: 'Monospace', value: 'monospace' },
  ]

  function onSelect(value: string) {
    popoverRef.current?.setShow(false)
    run(editor as Editor, 'fontFamily', {
      fontFamily: value,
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
          icon="format_font"
          contentClass="o-font-family-dropdown dropdown"
          tooltip={tr('editor.fontFamily')}
        >
          <OIcon name="arrow_drop_down" className="arrow" />
        </OCommandBtn>
      }
    >
      <OList hoverable clickable>
        {options.map((item, index) => {
          const active = editor?.isActive('textStyle', {
            fontFamily: item.value,
          })
          return (
            <Fragment key={index}>
              {item.separator && <ODivider />}
              <OListItem
                className={cx({ 'is-active': active })}
                onClick={() => onSelect(item.value)}
                suffix={active ? <OIcon name="done" small /> : null}
              >
                <span style={{ fontFamily: item.value }}>{item.label}</span>
              </OListItem>
            </Fragment>
          )
        })}
      </OList>
    </OPopover>
  )
}

OFontFamilyDropdown.displayName = 'OFontFamilyDropdown'

export default OFontFamilyDropdown

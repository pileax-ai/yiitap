import { useEffect, useRef, useState } from 'react'
import type { Editor } from '@tiptap/core'
import { cx } from '@yiitap/shared'
import useI18n from '../../hooks/useI18n'
import useTiptap from '../../hooks/useTiptap'
import useEditorRefresh from '../../hooks/useEditorRefresh'
import { OBtn } from '../ui/OBtn'
import { OIcon } from '../ui/OIcon'
import { OList } from '../ui/OList'
import { OListItem } from '../ui/OListItem'
import { OPopover, type OPopoverHandle } from '../ui/OPopover'
import { OTooltip } from '../ui/OTooltip'
import './OListDropdown.scss'

export interface OListDropdownProps {
  editor?: any
  className?: string
}

export function OListDropdown({ editor, className }: OListDropdownProps) {
  const { tr } = useI18n()
  const { run } = useTiptap()
  useEditorRefresh(editor)
  const popoverRef = useRef<OPopoverHandle>(null)
  const [current, setCurrent] = useState<Indexable>()

  const options: Indexable[] = [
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
    { label: tr('editor.taskList'), value: 'taskList', icon: 'check_box' },
  ]

  useEffect(() => {
    setCurrent(options[0])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function onSelectCurrent() {
    if (!current) return
    run(editor as Editor, current.value)
  }

  function onSelect(item: Indexable) {
    popoverRef.current?.setShow(false)
    setCurrent(item)
    run(editor as Editor, item.value)
  }

  return (
    <OPopover
      ref={popoverRef}
      className={cx('o-simple-command-btn', className)}
      contentClass="dropdown"
      triggerMode="click"
      trigger={
        <OTooltip
          trigger={
            <div className="o-list-dropdown o-button-group">
              <OBtn
                icon={current?.icon}
                className="o-command-btn"
                onClick={(event) => {
                  event.stopPropagation()
                  onSelectCurrent()
                }}
              />
              <OBtn icon="arrow_drop_down" className="o-command-btn" />
            </div>
          }
        >
          {current?.label}
        </OTooltip>
      }
    >
      <OList hoverable clickable>
        {options.map((item, index) => {
          const active = editor?.isActive(item.value)
          return (
            <OListItem
              key={index}
              className={cx({ 'is-active': active })}
              onClick={() => onSelect(item)}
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

OListDropdown.displayName = 'OListDropdown'

export default OListDropdown

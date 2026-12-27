import { useRef, useState } from 'react'
import type { Editor } from '@tiptap/core'
import { cx } from '../../utils'
import useI18n from '../../hooks/useI18n'
import useTiptap from '../../hooks/useTiptap'
import useEditorRefresh from '../../hooks/useEditorRefresh'
import { OColorBoard } from '../common/OColorBoard'
import { OBtn } from '../ui/OBtn'
import { OPopover, type OPopoverHandle } from '../ui/OPopover'
import { OTooltip } from '../ui/OTooltip'
import './OColorDropdown.scss'

export interface OColorDropdownProps {
  editor?: any
  className?: string
}

export function OColorDropdown({ editor, className }: OColorDropdownProps) {
  const { tr } = useI18n()
  const { run } = useTiptap()
  useEditorRefresh(editor)
  const popoverRef = useRef<OPopoverHandle>(null)
  const [color, setColor] = useState('#ff4d4f')

  function onSelectCurrent() {
    onSelect(color)
  }

  function onSelect(value: string) {
    popoverRef.current?.setShow(false)
    setColor(value)
    run(editor as Editor, 'color', {
      color: value,
    })
  }

  return (
    <OPopover
      ref={popoverRef}
      className={cx('o-simple-command-btn', className)}
      triggerMode="click"
      trigger={
        <OTooltip
          trigger={
            <div className="o-fore-color-dropdown o-button-group">
              <OBtn
                icon="format_color_text"
                className="o-command-btn label"
                onClick={(event) => {
                  event.stopPropagation()
                  onSelectCurrent()
                }}
              >
                <div
                  className="indicator"
                  style={{ background: color }}
                ></div>
              </OBtn>
              <OBtn icon="arrow_drop_down" className="o-command-btn" />
            </div>
          }
        >
          {tr('editor.textColor')}
        </OTooltip>
      }
    >
      <OColorBoard
        defaultColor=""
        defaultLabel={tr('editor.defaultColor')}
        activeColor={editor?.getAttributes('textStyle')?.color}
        onSelect={onSelect}
      />
    </OPopover>
  )
}

OColorDropdown.displayName = 'OColorDropdown'

export default OColorDropdown

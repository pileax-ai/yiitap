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
import './OBackgroundColorDropdown.scss'

export interface OBackgroundColorDropdownProps {
  editor?: any
  className?: string
}

export function OBackgroundColorDropdown({
  editor,
  className,
}: OBackgroundColorDropdownProps) {
  const { tr } = useI18n()
  const { run } = useTiptap()
  useEditorRefresh(editor)
  const popoverRef = useRef<OPopoverHandle>(null)
  const [color, setColor] = useState('#ffec3d')

  function onSelectCurrent() {
    onSelect(color)
  }

  function onSelect(value: string) {
    popoverRef.current?.setShow(false)
    setColor(value)
    run(editor as Editor, 'backgroundColor', {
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
            <div className="o-background-color-dropdown o-button-group">
              <OBtn
                icon="background_color"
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
          {tr('editor.highlightColor')}
        </OTooltip>
      }
    >
      <OColorBoard
        defaultColor=""
        defaultLabel={tr('editor.noColor')}
        activeColor={editor?.getAttributes('textStyle')?.backgroundColor}
        onSelect={onSelect}
      />
    </OPopover>
  )
}

OBackgroundColorDropdown.displayName = 'OBackgroundColorDropdown'

export default OBackgroundColorDropdown

import { useRef, useState } from 'react'
import type { Editor } from '@tiptap/core'
import { OIcon } from '../ui/OIcon'
import { OPopover, type OPopoverHandle } from '../ui/OPopover'
import { OTooltip } from '../ui/OTooltip'
import { OColorBoard } from './OColorBoard'
import useI18n from '../../hooks/useI18n'
import useTiptap from '../../hooks/useTiptap'
import { cx } from '../../utils'
import './OTableCellBackground.scss'

export interface OTableCellBackgroundProps {
  editor?: Editor
  className?: string
}

export function OTableCellBackground({
  editor,
  className,
}: OTableCellBackgroundProps) {
  const { tr } = useI18n()
  const { run } = useTiptap()
  const popoverRef = useRef<OPopoverHandle>(null)
  const [color, setColor] = useState('#ffec3d')

  function onSelectCurrent() {
    onSelect(color)
  }

  function onSelect(value: string) {
    popoverRef.current?.setShow(false)
    setColor(value)
    run(editor as Editor, 'tableCellAttribute', {
      name: 'background',
      value: value,
    })
  }

  return (
    <OPopover
      ref={popoverRef}
      className={cx('o-simple-command-btn', className)}
      placement="bottom-start"
      triggerMode="click"
      trigger={
        <OTooltip
          triggerMode="hover"
          trigger={
            <div className="o-table-cell-background o-button-group">
              <div
                className="o-command-btn label"
                onClick={(e) => {
                  e.stopPropagation()
                  onSelectCurrent()
                }}
              >
                <OIcon name="crop_16_9" className="arrow" />
                <div
                  className="indicator"
                  style={{ background: color }}
                ></div>
              </div>
              <div className="o-command-btn">
                <OIcon name="arrow_drop_down" />
              </div>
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
        onSelect={onSelect}
      />
    </OPopover>
  )
}

OTableCellBackground.displayName = 'OTableCellBackground'

export default OTableCellBackground

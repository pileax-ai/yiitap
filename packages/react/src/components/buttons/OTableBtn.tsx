import { useRef } from 'react'
import type { Editor } from '@tiptap/core'
import { cx } from '@yiitap/shared'
import useI18n from '../../hooks/useI18n'
import useTiptap from '../../hooks/useTiptap'
import { OCommandBtn } from '../common/OCommandBtn'
import { OTableGrid } from '../common/OTableGrid'
import { OPopover, type OPopoverHandle } from '../ui/OPopover'
import './OTableBtn.scss'

export interface OTableBtnProps {
  editor?: any
  className?: string
}

export function OTableBtn({ editor, className }: OTableBtnProps) {
  const { tr } = useI18n()
  const { run } = useTiptap()
  const popoverRef = useRef<OPopoverHandle>(null)

  function onSelect(options: Indexable) {
    popoverRef.current?.setShow(false)
    run(editor as Editor, 'tableInsert', options)
  }

  return (
    <OPopover
      ref={popoverRef}
      className={cx('o-simple-command-btn', className)}
      placement="bottom"
      triggerMode="click"
      arrow
      trigger={
        <OCommandBtn
          icon="window"
          contentClass="o-table-btn"
          tooltip={tr('table.insert')}
        />
      }
    >
      <OTableGrid onSelect={onSelect} />
    </OPopover>
  )
}

OTableBtn.displayName = 'OTableBtn'

export default OTableBtn

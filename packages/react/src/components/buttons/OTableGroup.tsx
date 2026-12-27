import type { HTMLAttributes } from 'react'
import type { Editor } from '@tiptap/core'
import { cx } from '../../utils'
import useI18n from '../../hooks/useI18n'
import useTiptap from '../../hooks/useTiptap'
import useEditorRefresh from '../../hooks/useEditorRefresh'
import { OMenubarBtn } from '../common/OMenubarBtn'
import { OTableCellBackground } from '../common/OTableCellBackground'
import './OTableGroup.scss'

export interface OTableGroupProps extends HTMLAttributes<HTMLElement> {
  editor?: Editor
}

export function OTableGroup({
  editor,
  className,
  ...rest
}: OTableGroupProps) {
  const { tr } = useI18n()
  const { run } = useTiptap()
  useEditorRefresh(editor)

  return (
    <section className={cx('o-table-group', className)} {...rest}>
      {editor?.can().mergeCells() && (
        <OMenubarBtn
          icon="cell_merge"
          tooltip={tr('table.merge')}
          onClick={() => run(editor, 'tableMergeCells')}
        />
      )}
      {editor?.can().splitCell() && (
        <OMenubarBtn
          icon="splitscreen_left"
          tooltip={tr('table.split')}
          onClick={() => run(editor, 'tableSplitCell')}
        />
      )}
      <OTableCellBackground editor={editor} />
    </section>
  )
}

OTableGroup.displayName = 'OTableGroup'

export default OTableGroup

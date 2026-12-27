import type { Editor } from '@tiptap/core'
import { cx } from '@yiitap/shared'
import useI18n from '../../hooks/useI18n'
import useTiptap from '../../hooks/useTiptap'
import useEditorRefresh from '../../hooks/useEditorRefresh'
import { OMenubarBtn } from '../common/OMenubarBtn'
import './ODetailsBtn.scss'

export interface ODetailsBtnProps {
  editor?: Editor
  className?: string
}

export function ODetailsBtn({ editor, className }: ODetailsBtnProps) {
  const { run } = useTiptap()
  const { tr } = useI18n()
  useEditorRefresh(editor)

  function onClick() {
    const { state } = editor
    const { selection } = state
    const { $from } = selection

    const node = $from.node()
    const nodeType = node.type.name
    run(editor, 'details', { type: nodeType })
  }

  return (
    <OMenubarBtn
      className={cx('o-details-btn', className)}
      icon="details_arrow"
      tooltip={tr('editor.details')}
      contentClass={{
        'is-active': editor?.isActive('details'),
      }}
      onClick={onClick}
    />
  )
}

ODetailsBtn.displayName = 'ODetailsBtn'

export default ODetailsBtn

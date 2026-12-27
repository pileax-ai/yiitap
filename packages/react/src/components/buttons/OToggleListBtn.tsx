import type { Editor } from '@tiptap/core'
import { cx } from '@yiitap/shared'
import useI18n from '../../hooks/useI18n'
import useTiptap from '../../hooks/useTiptap'
import useEditorRefresh from '../../hooks/useEditorRefresh'
import { OMenubarBtn } from '../common/OMenubarBtn'
import './OToggleListBtn.scss'

export interface OToggleListBtnProps {
  editor?: any
  className?: string
}

export function OToggleListBtn({ editor, className }: OToggleListBtnProps) {
  const { run } = useTiptap()
  const { tr } = useI18n()
  useEditorRefresh(editor)

  function onClick() {
    run(editor as Editor, 'toggleBlockToggle', { level: 0 })
  }

  return (
    <OMenubarBtn
      className={cx('o-toggle-list-btn', className)}
      icon="toggle_list"
      tooltip={tr('editor.toggleList')}
      contentClass={{
        'is-active': editor?.isActive('toggleHead', { level: 0 }),
      }}
      onClick={onClick}
    />
  )
}

OToggleListBtn.displayName = 'OToggleListBtn'

export default OToggleListBtn

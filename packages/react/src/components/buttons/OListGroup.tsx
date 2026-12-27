import type { HTMLAttributes } from 'react'
import type { Editor } from '@tiptap/core'
import { cx } from '@yiitap/shared'
import useI18n from '../../hooks/useI18n'
import useTiptap from '../../hooks/useTiptap'
import useEditorRefresh from '../../hooks/useEditorRefresh'
import { OMenubarBtn } from '../common/OMenubarBtn'
import './OListGroup.scss'

export interface OListGroupProps extends HTMLAttributes<HTMLDivElement> {
  editor?: Editor
}

export function OListGroup({ editor, className, ...rest }: OListGroupProps) {
  const { tr } = useI18n()
  const { run } = useTiptap()
  useEditorRefresh(editor)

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

  function onClick(item: Indexable) {
    run(editor, item.value)
  }

  return (
    <div className={cx('o-list-group', className)} {...rest}>
      {options.map((item, index) => (
        <OMenubarBtn
          key={index}
          icon={item.icon}
          tooltip={item.label}
          contentClass={{ 'is-active': editor?.isActive(item.value) }}
          onClick={() => onClick(item)}
        />
      ))}
    </div>
  )
}

OListGroup.displayName = 'OListGroup'

export default OListGroup

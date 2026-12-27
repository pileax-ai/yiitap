import type { HTMLAttributes } from 'react'
import type { Editor } from '@tiptap/core'
import { cx } from '../../utils'
import useI18n from '../../hooks/useI18n'
import useTiptap from '../../hooks/useTiptap'
import useEditorRefresh from '../../hooks/useEditorRefresh'
import { OMenubarBtn } from '../common/OMenubarBtn'
import './OAlignGroup.scss'

export interface OAlignGroupProps extends HTMLAttributes<HTMLDivElement> {
  editor?: Editor
}

export function OAlignGroup({
  editor,
  className,
  ...rest
}: OAlignGroupProps) {
  const { tr } = useI18n()
  const { run } = useTiptap()
  useEditorRefresh(editor)

  const alignments: Indexable[] = [
    { label: tr('editor.left'), value: 'left', icon: 'format_align_left' },
    {
      label: tr('editor.center'),
      value: 'center',
      icon: 'format_align_center',
    },
    { label: tr('editor.right'), value: 'right', icon: 'format_align_right' },
  ]

  function onClick(item: Indexable) {
    run(editor, 'textAlign', {
      textAlign: item.value,
    })
  }

  return (
    <div className={cx('o-align-group', className)} {...rest}>
      {alignments.map((item, index) => (
        <OMenubarBtn
          key={index}
          icon={item.icon}
          tooltip={item.label}
          contentClass={{
            'is-active': editor?.isActive({ textAlign: item.value }),
          }}
          onClick={() => onClick(item)}
        />
      ))}
    </div>
  )
}

OAlignGroup.displayName = 'OAlignGroup'

export default OAlignGroup

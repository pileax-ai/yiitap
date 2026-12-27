import { useRef, useState } from 'react'
import type { Editor } from '@tiptap/core'
import { NodeSelection } from '@tiptap/pm/state'
import { cx } from '@yiitap/shared'
import useI18n from '../../hooks/useI18n'
import useTiptap from '../../hooks/useTiptap'
import useEditorRefresh from '../../hooks/useEditorRefresh'
import { OCommandBtn } from '../common/OCommandBtn'
import { OMetaInput } from '../common/OMetaInput'
import { OPopover, type OPopoverHandle } from '../ui/OPopover'
import './OInlineMathBtn.scss'

export interface OInlineMathBtnProps {
  editor: Editor
  className?: string
}

export function OInlineMathBtn({ editor, className }: OInlineMathBtnProps) {
  const { tr } = useI18n()
  const { run } = useTiptap()
  useEditorRefresh(editor)
  const popoverRef = useRef<OPopoverHandle>(null)
  const [showPopover, setShowPopover] = useState(false)
  const [latex, setLatex] = useState('')
  const [pos, setPos] = useState<number | null>(null)

  function onShow() {
    setLatex('')
    setPos(null)
    if (editor.isActive('inlineMath')) {
      const { state } = editor
      const { selection } = state

      if (selection instanceof NodeSelection) {
        const node = selection.node
        setPos(selection.from)

        if (node.type.name === 'inlineMath') {
          setLatex(node.attrs.latex)
        }
      }
    }
  }

  function onCancel() {
    popoverRef.current?.setShow(false)
  }

  function onConfirm(value: string) {
    if (pos) {
      if (value) {
        run(editor, 'inlineMathUpdate', {
          latex: value,
          pos,
        })
      } else {
        run(editor, 'inlineMathDelete', {
          pos,
        })
      }
    } else {
      if (value) {
        run(editor, 'inlineMathInsert', {
          latex: value,
          pos,
        })
      }
    }
    popoverRef.current?.setShow(false)
  }

  function onHelp() {
    window.open('https://katex.org/docs/supported.html', 'target')
  }

  return (
    <OPopover
      ref={popoverRef}
      className={cx('o-simple-command-btn', className)}
      placement="bottom"
      triggerMode="click"
      arrow
      onShowChange={(show) => {
        onShow()
        setShowPopover(show)
      }}
      trigger={
        <OCommandBtn
          icon="function"
          contentClass={{ 'is-active': editor?.isActive('inlineMath') }}
          tooltip={tr('editor.inlineMath')}
        />
      }
    >
      {showPopover && (
        <OMetaInput
          title={pos ? tr('label.edit') : tr('editor.add')}
          val={latex}
          icon="function"
          onCancel={onCancel}
          onConfirm={onConfirm}
          headerRight={
            <OCommandBtn
              icon="help"
              tooltip={tr('label.help')}
              onClick={onHelp}
            />
          }
        />
      )}
    </OPopover>
  )
}

OInlineMathBtn.displayName = 'OInlineMathBtn'

export default OInlineMathBtn

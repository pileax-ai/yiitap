import { useRef, useState } from 'react'
import type { Editor } from '@tiptap/core'
import { NodeSelection } from '@tiptap/pm/state'
import { cx } from '../../utils'
import useI18n from '../../hooks/useI18n'
import useTiptap from '../../hooks/useTiptap'
import { OCommandBtn } from '../common/OCommandBtn'
import { OMetaInput } from '../common/OMetaInput'
import { OPopover, type OPopoverHandle } from '../ui/OPopover'
import './OInlineMathEditBtn.scss'

export interface OInlineMathEditBtnProps {
  editor: Editor
  className?: string
}

export function OInlineMathEditBtn({
  editor,
  className,
}: OInlineMathEditBtnProps) {
  const { tr } = useI18n()
  const { run } = useTiptap()
  const popoverRef = useRef<OPopoverHandle>(null)
  const [showPopover, setShowPopover] = useState(false)
  const [latex, setLatex] = useState('')
  const [pos, setPos] = useState<number | null>(null)

  function onShow() {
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
    console.log('confirm', value)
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
        <OCommandBtn icon="edit" tooltip={tr('label.edit')} />
      }
    >
      {showPopover && (
        <OMetaInput
          title={tr('label.edit')}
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

OInlineMathEditBtn.displayName = 'OInlineMathEditBtn'

export default OInlineMathEditBtn

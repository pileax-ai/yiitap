import { useEffect, useRef, useState } from 'react'
import type { Editor } from '@tiptap/core'
import { InlinePlaceholderKey } from '@yiitap/extension-placeholder'
import { NodeSelection } from '@tiptap/pm/state'
import { useTiptap } from '../../hooks'

import { OIcon } from '../ui/OIcon'
import { OInput, type OInputHandle } from '../ui/OInput'
import './OInlineMathMenu.scss'

export interface OInlineMathMenuProps {
  editor: Editor
  menuClass?: string
  onConfirm?: () => void
}

export function OInlineMathMenu({ editor, onConfirm }: OInlineMathMenuProps) {
  const { run } = useTiptap()
  const inputRef = useRef<OInputHandle>(null)
  const [latex, setLatex] = useState('')
  const posRef = useRef<number | null>(null)

  function onLoad() {
    setLatex('')
    posRef.current = null
    if (editor.isActive('inlineMath')) {
      const { state } = editor
      const { selection } = state

      if (selection instanceof NodeSelection) {
        const node = selection.node
        posRef.current = selection.from

        if (node.type.name === 'inlineMath') {
          setLatex(node.attrs.latex)
        }
      }
    }
    setTimeout(() => {
      inputRef.current?.focus()
    }, 300)
  }

  function handleConfirm() {
    if (posRef.current) {
      if (latex) {
        run(editor, 'inlineMathUpdate', {
          latex: latex,
        })
      } else {
        run(editor, 'inlineMathDelete', {
          pos: posRef.current,
        })
      }
    } else {
      if (latex) {
        run(editor, 'inlineMathInsert', {
          latex: latex,
        })
      }
    }

    setTimeout(() => {
      onConfirm?.()
    }, 0)
  }

  const onFocus = () => {
    editor.view.dispatch(
      editor.state.tr.setMeta(InlinePlaceholderKey, { type: 'hide' })
    )
  }

  useEffect(() => {
    onLoad()
    editor.on('focus', onFocus)
    return () => {
      editor.off('focus', onFocus)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor])

  if (!editor) return null

  return (
    <section className="o-inline-math-menu tiptap-toolbar">
      <OInput
        ref={inputRef}
        value={latex}
        onChange={setLatex}
        type="text"
        autoFocus
        clearable
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            handleConfirm()
          }
        }}
        prefix={<OIcon name="function" className="o-tips" />}
        suffix={
          latex ? (
            <OIcon
              name="keyboard_return"
              className="clear o-tips"
              onClick={() => handleConfirm()}
            />
          ) : undefined
        }
      />
    </section>
  )
}

OInlineMathMenu.displayName = 'OInlineMathMenu'

export default OInlineMathMenu

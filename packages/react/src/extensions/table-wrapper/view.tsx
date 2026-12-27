import { useEffect, useState } from 'react'
import type { ReactNodeViewProps } from '@tiptap/react'
import { NodeViewContent } from '@tiptap/react'
import { ONodeView } from '../../components/common/ONodeView'
import useEditorRefresh from '../../hooks/useEditorRefresh'
import './view.scss'

export function View(props: ReactNodeViewProps) {
  const { editor, node, getPos } = props
  useEditorRefresh(editor)
  const [showPopover, setShowPopover] = useState(false)

  const isFocused = (() => {
    const { selection } = editor.view.state
    const pos = selection.from
    const nodeFrom = getPos()
    const nodeTo = nodeFrom + node.nodeSize
    return pos >= nodeFrom && pos <= nodeTo
  })()

  function onShowPopover(value: boolean) {
    setShowPopover(value)
  }

  useEffect(() => {
    onShowPopover(isFocused)
  }, [isFocused])

  return (
    <ONodeView {...props} className="o-table-wrapper-view">
      <NodeViewContent<'table'> as="table" />
    </ONodeView>
  )
}

View.displayName = 'OTableWrapperView'

export default View

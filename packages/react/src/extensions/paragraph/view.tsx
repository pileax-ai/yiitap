import type { ReactNodeViewProps } from '@tiptap/react'
import { NodeViewContent } from '@tiptap/react'
import { ONodeView } from '../../components/common/ONodeView'
import './view.scss'

export function View({ node, ...props }: ReactNodeViewProps) {
  return (
    <ONodeView {...props} node={node} className="o-paragraph-view">
      <NodeViewContent<'p'>
        as="p"
        style={{ textAlign: node.attrs.textAlign }}
      />
    </ONodeView>
  )
}

View.displayName = 'OParagraphView'

export default View

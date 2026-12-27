import type { ReactNodeViewProps } from '@tiptap/react'
import { NodeViewContent } from '@tiptap/react'
import { ONodeView } from '../../components/common/ONodeView'
import './view.scss'

export function View(props: ReactNodeViewProps) {
  return (
    <ONodeView {...props} className="o-blockquote-view">
      <blockquote>
        <NodeViewContent />
      </blockquote>
    </ONodeView>
  )
}

View.displayName = 'OBlockquoteView'

export default View

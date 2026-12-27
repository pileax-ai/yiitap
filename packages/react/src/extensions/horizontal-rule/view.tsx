import type { ReactNodeViewProps } from '@tiptap/react'
import { NodeViewContent } from '@tiptap/react'
import { ONodeView } from '../../components/common/ONodeView'
import './view.scss'

export function View(props: ReactNodeViewProps) {
  return (
    <ONodeView {...props} className="o-horizontal-view">
      <div className="horizontal">
        <NodeViewContent<'div'> as="div" className="divider" />
      </div>
    </ONodeView>
  )
}

View.displayName = 'OHorizontalRuleView'

export default View

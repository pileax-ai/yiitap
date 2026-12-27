import { useState } from 'react'
import type { ReactNodeViewProps } from '@tiptap/react'
import { NodeViewContent } from '@tiptap/react'
import { ONodeView } from '../../components/common/ONodeView'
import { OIcon } from '../../components/ui/OIcon'
import { cx } from '@yiitap/shared'
import './view.scss'

export function View(props: ReactNodeViewProps) {
  const { node, updateAttributes } = props
  const [open, setOpen] = useState(!!node.attrs.open)

  function toggle() {
    const newValue = !open
    setOpen(newValue)
    updateAttributes({ open: newValue })
  }

  return (
    <ONodeView {...props} className="o-details-view">
      <div className={cx('details', { 'is-open': open })}>
        <button type="button" onClick={() => toggle()}>
          <OIcon name="details_arrow" />
        </button>
        <NodeViewContent />
      </div>
    </ONodeView>
  )
}

View.displayName = 'ODetailsView'

export default View

import type { ReactNode } from 'react'
import { NodeViewWrapper } from '@tiptap/react'
import { cx } from '@yiitap/shared'
import './ONodeView.scss'

export interface ONodeViewProps {
  node: { attrs: Record<string, any>; [key: string]: any }
  className?: string
  children?: ReactNode
  [key: string]: any
}

/**
 * Shared wrapper for node views.
 *
 * React counterpart of `ONodeView.vue`:
 * `<ONodeView {...props} className="o-xxx-view">...</ONodeView>`
 */
export function ONodeView({ node, className, children }: ONodeViewProps) {
  return (
    <NodeViewWrapper
      className={cx('o-node-view', className)}
      data-id={node?.attrs?.id}
    >
      {children}
    </NodeViewWrapper>
  )
}

ONodeView.displayName = 'ONodeView'

export default ONodeView

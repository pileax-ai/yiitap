import { ReactNodeViewRenderer } from '@tiptap/react'
import { TableHeader } from '@tiptap/extension-table'
import type { TableHeaderOptions } from '@tiptap/extension-table'

import View from './view'

function headerAttrs(node: any): Record<string, string> {
  const attrs: Record<string, string> = {
    colspan: String(node.attrs.colspan ?? 1),
    rowspan: String(node.attrs.rowspan ?? 1),
  }
  if (node.attrs.background) {
    attrs.background = node.attrs.background
    attrs.style = `background: ${node.attrs.background}`
  }
  return attrs
}

const OTableHeader = TableHeader.extend<TableHeaderOptions>({
  addAttributes() {
    return {
      ...this.parent?.(),
      background: {
        default: '',
      },
    }
  },

  addNodeView() {
    return ReactNodeViewRenderer(View, {
      as: 'th',
      className: 'o-table-header-view',
      stopEvent: () => false,
      attrs: ({ node }) => headerAttrs(node),
    })
  },
})

export default OTableHeader

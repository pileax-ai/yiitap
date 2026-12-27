import { ReactNodeViewRenderer } from '@tiptap/react'
import { TableCell } from '@tiptap/extension-table'
import type { TableCellOptions } from '@tiptap/extension-table'

import View from './view'

function cellAttrs(node: any): Record<string, string> {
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

const OTableCell = TableCell.extend<TableCellOptions>({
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
      as: 'td',
      className: 'o-table-cell-view',
      stopEvent: () => false,
      attrs: ({ node }) => cellAttrs(node),
    })
  },
})

export default OTableCell

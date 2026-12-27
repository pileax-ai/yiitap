import { ReactNodeViewRenderer } from '@tiptap/react'
import { TableWrapper } from '@yiitap/extension-table-wrapper'

import View from './view'

const OTableWrapper = TableWrapper.extend({
  addNodeView() {
    return ReactNodeViewRenderer(View, {
      stopEvent: () => {
        return false
      },
    })
  },
})

export default OTableWrapper

import { ReactNodeViewRenderer } from '@tiptap/react'
import {
  DatabaseBlock,
  type DatabaseBlockOptions,
} from '@yiitap/extension-database'

import View from './view'

const ODatabaseBlock = DatabaseBlock.extend<DatabaseBlockOptions>({
  addNodeView() {
    return ReactNodeViewRenderer(View)
  },
})

export default ODatabaseBlock

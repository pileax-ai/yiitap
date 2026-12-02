import { VueNodeViewRenderer } from '@tiptap/vue-3'
import {
  DatabaseBlock,
  type DatabaseBlockOptions,
} from '@yiitap/extension-database'

import View from './view.vue'

const ODatabaseBlock = DatabaseBlock.extend<DatabaseBlockOptions>({
  addNodeView() {
    return VueNodeViewRenderer(View)
  },
})

export default ODatabaseBlock

import { ReactNodeViewRenderer } from '@tiptap/react'
import HorizontalRule, {
  type HorizontalRuleOptions,
} from '@tiptap/extension-horizontal-rule'

import View from './view'

const OHorizontalRule = HorizontalRule.extend<HorizontalRuleOptions>({
  draggable: true,

  addNodeView() {
    return ReactNodeViewRenderer(View)
  },
})

export default OHorizontalRule

export type { HorizontalRuleOptions }

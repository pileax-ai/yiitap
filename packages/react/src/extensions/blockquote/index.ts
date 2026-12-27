import { ReactNodeViewRenderer } from '@tiptap/react'
import Blockquote, {
  type BlockquoteOptions as OBlockquoteOptions,
} from '@yiitap/extension-blockquote'

import View from './view'

export const OBlockquote = Blockquote.extend<OBlockquoteOptions>({
  addNodeView() {
    return ReactNodeViewRenderer(View)
  },
})

export default OBlockquote
export type { OBlockquoteOptions }

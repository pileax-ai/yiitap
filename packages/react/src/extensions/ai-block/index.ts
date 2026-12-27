import { ReactNodeViewRenderer } from '@tiptap/react'
import AiBlock from '@yiitap/extension-ai-block'
import type { AiBlockOptions } from '@yiitap/extension-ai-block'
import View from './view'

const OAiBlock = AiBlock.extend<AiBlockOptions>({
  addNodeView() {
    return ReactNodeViewRenderer(View)
  },
})

export default OAiBlock
export type { AiBlockOptions }

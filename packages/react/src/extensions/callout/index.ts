import { ReactNodeViewRenderer } from '@tiptap/react'
import Callout from '@yiitap/extension-callout'
import type { CalloutOptions } from '@yiitap/extension-callout'
import View from './view'

const OCallout = Callout.extend<CalloutOptions>({
  addNodeView() {
    return ReactNodeViewRenderer(View)
  },
})

export default OCallout
export type { CalloutOptions }

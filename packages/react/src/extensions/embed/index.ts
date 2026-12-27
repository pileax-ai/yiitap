import { ReactNodeViewRenderer } from '@tiptap/react'
import Embed from '@yiitap/extension-embed'

import View from './view'

const OEmbed = Embed.extend({
  addNodeView() {
    return ReactNodeViewRenderer(View)
  },
}).configure({
  inline: true, // Set true to support alignment
})

export default OEmbed

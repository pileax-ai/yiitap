import { ReactNodeViewRenderer } from '@tiptap/react'
import Image from '@yiitap/extension-image'
import type { ImageOptions } from '@yiitap/extension-image'

import View from './view'

const OImage = Image.extend<ImageOptions>({
  addNodeView() {
    return ReactNodeViewRenderer(View)
  },
}).configure({
  inline: true, // Set true to support alignment
})

export default OImage

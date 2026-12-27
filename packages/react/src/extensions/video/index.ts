import { ReactNodeViewRenderer } from '@tiptap/react'
import { Video } from '@yiitap/extension-video'
import View from './view'

export const OVideo = Video.extend({
  addNodeView() {
    return ReactNodeViewRenderer(View)
  },
})

export default OVideo

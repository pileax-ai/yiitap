import { ReactNodeViewRenderer } from '@tiptap/react'
import ModelViewer from '@yiitap/extension-model-viewer'
import View from './view'

export const OModelViewer = ModelViewer.extend({
  addNodeView() {
    return ReactNodeViewRenderer(View)
  },
})

export default OModelViewer

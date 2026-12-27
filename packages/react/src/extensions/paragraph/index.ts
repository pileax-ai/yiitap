import { ReactNodeViewRenderer } from '@tiptap/react'
import Paragraph, { type ParagraphOptions } from '@tiptap/extension-paragraph'

import View from './view'

const OParagraph = Paragraph.extend({
  draggable: false,

  addNodeView() {
    return ReactNodeViewRenderer(View, {
      // Render the content DOM as a span inside <p> (a div is invalid inside <p>)
      contentDOMElementTag: 'span',
      stopEvent: () => false,
    })
  },
})

export default OParagraph

export type { ParagraphOptions }

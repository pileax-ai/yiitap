import { ReactNodeViewRenderer } from '@tiptap/react'
import Audio, { type AudioOptions } from '@tiptap/extension-audio'
import View from './view'

export const OAudio = Audio.extend<AudioOptions>({
  addNodeView() {
    return ReactNodeViewRenderer(View)
  },
})

export default OAudio

export type { AudioOptions }

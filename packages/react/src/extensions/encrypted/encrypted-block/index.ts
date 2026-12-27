import { ReactNodeViewRenderer } from '@tiptap/react'
import {
  EncryptedBlock,
  EncryptionMeta,
  type EncryptedBlockOptions,
  type EncryptionMetaOptions,
} from '@yiitap/extension-encrypted'
import View from './view'

const OEncryptedBlock = EncryptedBlock.extend<EncryptedBlockOptions>({
  addNodeView() {
    return ReactNodeViewRenderer(View)
  },
})

export { OEncryptedBlock, EncryptionMeta as OEncryptionMeta }
export type { EncryptedBlockOptions, EncryptionMetaOptions }

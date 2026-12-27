import { forwardRef, useImperativeHandle } from 'react'
import type { Editor, Range } from '@tiptap/core'
import { OEmojiSelect } from '../../../components/common/OEmojiSelect'
import './view.scss'

export interface ColonViewProps {
  items: Indexable[]
  query?: string
  command?: (item: any) => void
  editor: Editor
  range: Range
  [key: string]: any
}

export interface ColonViewHandle {
  onKeyDown: (props: { event: KeyboardEvent }) => boolean
}

export const View = forwardRef<ColonViewHandle, ColonViewProps>(
  function ColonView(props, ref) {
    const { items, query = '', editor, range } = props

    function onSelect(options: Indexable) {
      const commands = editor.commands
      commands.deleteRange(range)
      editor.commands.insertContent(options.emoji)
      editor.chain().focus()
    }

    function onKeyDown(_props: { event: KeyboardEvent }) {
      return false
    }

    useImperativeHandle(ref, () => ({ onKeyDown }))

    return (
      <section className="o-colon-view">
        <OEmojiSelect items={items} query={query} onSelect={onSelect} />
      </section>
    )
  }
)

View.displayName = 'ColonView'

export default View

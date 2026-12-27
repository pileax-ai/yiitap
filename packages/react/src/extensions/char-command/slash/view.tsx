import {
  Fragment,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useState,
} from 'react'
import type { Editor, Range } from '@tiptap/core'
import { ODivider } from '../../../components/ui/ODivider'
import { OIcon } from '../../../components/ui/OIcon'
import { OList } from '../../../components/ui/OList'
import { OListItem } from '../../../components/ui/OListItem'
import { OScrollArea } from '../../../components/common/OScrollArea'
import useI18n from '../../../hooks/useI18n'
import useTiptap from '../../../hooks/useTiptap'
import useEditorRefresh from '../../../hooks/useEditorRefresh'
import { BasicBlocks } from '../../../constants/block'
import { isExtensionInstalled } from '../../../utils'
import { cx } from '../../../utils'
import './view.scss'

export interface SlashViewProps {
  items: Indexable[]
  command: (item: Indexable) => void
  editor: Editor
  range: Range
  query?: string
  [key: string]: any
}

export interface SlashViewHandle {
  onKeyDown: (props: { event: KeyboardEvent }) => boolean
  setEmoji: (emoji: string) => void
}

export const View = forwardRef<SlashViewHandle, SlashViewProps>(
  function SlashView(props, ref) {
    const { items, editor, range } = props
    const { tr } = useI18n()
    const { onCommand, run } = useTiptap()
    useEditorRefresh(editor)

    const [view] = useState('main')
    const [selectedIndex, setSelectedIndex] = useState(0)

    const filteredItem = items.filter((item) =>
      isExtensionInstalled(editor, item.value)
    )

    const basicBlocks = BasicBlocks.slice(1)

    function onClick(item: Indexable) {
      switch (item.value) {
        default:
          runCommand(item)
          break
      }
      return true
    }

    function runCommand(item: Indexable) {
      const focus = editor.chain().focus().deleteRange(range)
      const commands = editor.commands
      const blocks = [
        'blockMath',
        'codeBlock',
        'content',
        'details',
        'diagram',
        'emoji',
        'inlineMath',
        'multiColumn',
        'taskList',
      ]
      if (blocks.includes(item.value)) {
        commands.deleteRange(range)
        run(editor, item.value, item.options)
      } else {
        onCommand(commands, focus, item.value, item.options)
      }
    }

    function onKeyDown({ event }: { event: KeyboardEvent }) {
      if (event.key === 'ArrowUp') {
        upHandler()
        return true
      }
      if (event.key === 'ArrowDown') {
        downHandler()
        return true
      }
      if (event.key === 'Enter') {
        event.preventDefault()
        event.stopPropagation()
        enterHandler()
        return true
      }
      return false
    }

    function upHandler() {
      setSelectedIndex(
        (selectedIndex) => (selectedIndex + items.length - 1) % items.length
      )
    }

    function downHandler() {
      setSelectedIndex((selectedIndex) => (selectedIndex + 1) % items.length)
    }

    function enterHandler() {
      selectItem(selectedIndex)
    }

    function selectItem(index: number) {
      const item = items[index]
      if (item) {
        onClick(item)
      }
    }

    function setEmoji(emoji: string) {
      onClick({ value: 'content', options: { content: emoji } })
    }

    useImperativeHandle(ref, () => ({ onKeyDown, setEmoji }))

    useEffect(() => {
      setSelectedIndex(0)
    }, [items])

    return (
      <OScrollArea className="o-shadow-3 o-menu">
        <section className={cx('o-slash-view', `view-${view}`)}>
          {view === 'main' && (
            <section className="view-main">
              <OList hoverable clickable>
                {filteredItem.length ? (
                  filteredItem.map((item, index) => (
                    <Fragment key={index}>
                      {item.group ? (
                        <>
                          {index > 0 && <ODivider />}
                          <div className="group o-tips">{tr(item.group)}</div>
                        </>
                      ) : null}
                      <OListItem
                        className={cx('item', {
                          'is-active': index === selectedIndex,
                        })}
                        onClick={() => onClick(item)}
                        prefix={<OIcon name={item.icon} color={item.color} />}
                        suffix={
                          <span className="o-tips">{item.tips}</span>
                        }
                      >
                        {tr(item.label)}
                      </OListItem>
                    </Fragment>
                  ))
                ) : (
                  <div className="item">No result</div>
                )}
              </OList>
            </section>
          )}
          {view === 'emoji' && (
            <section className="view-emoji">
              {/* <o-emoji-select @set="setEmoji" /> */}
            </section>
          )}
          {view === 'ai' && (
            <section className="view-emoji">
              {/* <o-ai-generator :editor="editor" :range="range" /> */}
            </section>
          )}
        </section>
      </OScrollArea>
    )
  }
)

View.displayName = 'SlashView'

export default View

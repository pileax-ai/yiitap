import { forwardRef, useEffect, useImperativeHandle, useState } from 'react'
import { cx } from '@yiitap/shared'
import './view.scss'

export interface EmojiViewProps {
  items: Indexable[]
  command: (props: { name: string }) => void
  editor: any
  [key: string]: any
}

export interface EmojiViewHandle {
  onKeyDown: (props: { event: KeyboardEvent }) => boolean
}

export const View = forwardRef<EmojiViewHandle, EmojiViewProps>(
  function EmojiView(props, ref) {
    const { items, command } = props
    const [selectedIndex, setSelectedIndex] = useState(0)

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
        command({ name: item.name })
      }
    }

    useImperativeHandle(ref, () => ({ onKeyDown }))

    useEffect(() => {
      setSelectedIndex(0)
    }, [items])

    return (
      <div className="dropdown-menu">
        {items.map((item, index) => (
          <button
            key={index}
            className={cx({ 'is-selected': index === selectedIndex })}
            onClick={() => selectItem(index)}
          >
            {item.fallbackImage ? (
              <img
                src={item.fallbackImage}
                style={{ verticalAlign: 'middle' }}
              />
            ) : (
              item.emoji
            )}
            {` :${item.name}:`}
          </button>
        ))}
      </div>
    )
  }
)

View.displayName = 'EmojiView'

export default View

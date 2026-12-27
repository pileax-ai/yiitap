import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
} from 'react'
import useI18n from '../../hooks/useI18n'
import { cx } from '@yiitap/shared'
import { ODivider } from '../ui/ODivider'
import { OList } from '../ui/OList'
import { OPopover, type OPopoverHandle } from '../ui/OPopover'
import { OBlockListItem } from './OBlockListItem'
import { OScrollArea } from './OScrollArea'
import './OBlockList.scss'

export interface OBlockListProps extends Omit<
  HTMLAttributes<HTMLUListElement>,
  'onSelect'
> {
  items: BlockOption[]
  useKeyboard?: boolean
  onSelect?: (item: Indexable, child?: Indexable) => void
}

export function OBlockList({
  items,
  useKeyboard = false,
  onSelect,
  className,
  ...rest
}: OBlockListProps) {
  const { tr } = useI18n()
  const popoversRef = useRef<Record<number, OPopoverHandle | null>>({})
  const [selectedIndex, setSelectedIndex] = useState(0)
  const selectedIndexRef = useRef(0)

  const setPopoverRef = (el: OPopoverHandle | null, index: number) => {
    if (el) {
      popoversRef.current[index] = el
    }
  }

  function updateSelectedIndex(index: number) {
    selectedIndexRef.current = index
    setSelectedIndex(index)
  }

  function onClick(item: Indexable, index: number, child?: Indexable) {
    onSelect?.(item, child)
    if (popoversRef.current[index]) {
      popoversRef.current[index]?.setShow(false)
    }
  }

  function upHandler() {
    updateSelectedIndex(
      (selectedIndexRef.current + items.length - 1) % items.length
    )
  }

  function downHandler() {
    updateSelectedIndex((selectedIndexRef.current + 1) % items.length)
  }

  function enterHandler() {
    onClick(items[selectedIndexRef.current], selectedIndexRef.current)
  }

  function onKeydown(event: KeyboardEvent) {
    switch (event.key) {
      case 'ArrowUp':
        event.preventDefault()
        upHandler()
        break
      case 'ArrowDown':
        event.preventDefault()
        downHandler()
        break
      case 'Enter':
        event.preventDefault()
        enterHandler()
        break
      default:
    }
  }

  useEffect(() => {
    if (!useKeyboard) return

    window.addEventListener('keydown', onKeydown)
    return () => {
      window.removeEventListener('keydown', onKeydown)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [useKeyboard, items, onSelect])

  return (
    <OList
      className={cx('o-block-list', className)}
      hoverable
      clickable
      {...rest}
    >
      {items.length ? (
        items.map((item, index) => (
          <Fragment key={index}>
            {item.group ? (
              <>
                {index > 0 ? <ODivider /> : null}
                <div className="group o-tips">{tr(item.group)}</div>
              </>
            ) : null}
            {item.children?.length ? (
              <OPopover
                ref={(el) => setPopoverRef(el, index)}
                placement="right-start"
                contentClass="dropdown"
                offset={[-10, 6]}
                trigger={
                  <OBlockListItem
                    item={item}
                    className={cx('item', {
                      'is-active': index === selectedIndex,
                    })}
                    clickable
                  />
                }
              >
                <OScrollArea>
                  <OBlockList
                    items={item.children}
                    onSelect={(child) => onClick(item, index, child)}
                  />
                </OScrollArea>
              </OPopover>
            ) : (
              <OBlockListItem
                item={item}
                className={cx('item', { 'is-active': index === selectedIndex })}
                clickable
                onClick={() => onClick(item, index)}
              />
            )}
          </Fragment>
        ))
      ) : (
        <div className="item">{tr('label.noResults')}</div>
      )}
    </OList>
  )
}

OBlockList.displayName = 'OBlockList'

export default OBlockList

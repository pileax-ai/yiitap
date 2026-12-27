import { useEffect, useRef, useState, type CSSProperties } from 'react'
import {
  filterEmojiGroups,
  emojiGroups,
  emojiGroupIcons,
} from '@yiitap/util-emoji'
import useI18n from '../../hooks/useI18n'
import { cx } from '../../utils'
import { OIcon } from '../ui/OIcon'
import { OInput } from '../ui/OInput'
import { OTooltip } from '../ui/OTooltip'
import './OEmojiSelect.scss'

const RECENT_MAX_LIMIT = 24
const LOCAL_STORAGE_KEY = 'yiitap.emojis'

export interface OEmojiSelectProps {
  items?: Indexable[]
  query?: string
  enableSearch?: boolean
  onSelect?: (item: Indexable) => void
  className?: string
  style?: CSSProperties
  [key: string]: any
}

export function OEmojiSelect({
  items,
  query = '',
  enableSearch = false,
  onSelect,
  className,
  style,
  ...rest
}: OEmojiSelectProps) {
  const { tr } = useI18n()
  const [value, setValue] = useState('')
  const [emojiItems] = useState<Indexable[]>(
    () => (items?.length ? items : emojiGroups) as Indexable[]
  )
  const [searchResults, setSearchResults] = useState<Indexable[]>([])
  const [recentEmojis, setRecentEmojis] = useState<Indexable[]>([])
  const [groupIndex, setGroupIndex] = useState(0)
  const groupIndexRef = useRef(0)

  const scrollContainerRef = useRef<HTMLElement | null>(null)
  const groupRefs = useRef<Record<number, HTMLElement>>({})
  const isClickScrollingRef = useRef(false)
  const observerRef = useRef<IntersectionObserver | null>(null)

  const combinedGroups = (() => {
    if (recentEmojis.length === 0 || query) {
      return emojiItems
    }

    const recentGroup = {
      name: 'Recent',
      slug: 'recent',
      emojis: recentEmojis,
    }

    return [recentGroup, ...emojiItems] as Indexable[]
  })()

  const visibleGroups = value ? searchResults : combinedGroups

  const isNotEmpty = (() => {
    let notEmpty = false
    const groups = visibleGroups || []
    groups.map((item: Indexable) => {
      notEmpty = notEmpty || Boolean(item.emojis?.length)
    })
    return notEmpty
  })()

  function updateGroupIndex(index: number) {
    groupIndexRef.current = index
    setGroupIndex(index)
  }

  function loadRecentEmojis() {
    try {
      const data = localStorage.getItem(LOCAL_STORAGE_KEY)
      setRecentEmojis(data ? JSON.parse(data) : [])
    } catch (e) {
      setRecentEmojis([])
    }
  }

  function saveToRecent(item: Indexable) {
    // Remove duplicate if it already exists
    const filtered = recentEmojis.filter((e) => e.emoji !== item.emoji)
    // Unshift to the front
    filtered.unshift(item)
    // Slice to limit size
    if (filtered.length > RECENT_MAX_LIMIT) {
      filtered.splice(RECENT_MAX_LIMIT)
    }
    setRecentEmojis(filtered)
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(filtered))
  }

  function setGroupRef(el: HTMLElement | null, index: number) {
    if (el) {
      groupRefs.current[index] = el
    }
  }

  function onSearch(nextValue: string = value) {
    updateGroupIndex(0)
    setSearchResults(
      nextValue ? (filterEmojiGroups(nextValue) as Indexable[]) : []
    )

    // Re-init observer after search results change and DOM updates
    setTimeout(() => {
      initObserver()
    }, 0)
  }

  function onSelected(item: Indexable) {
    saveToRecent(item)
    onSelect?.(item)
  }

  function onScroll() {
    if (isClickScrollingRef.current) {
      // If it's a click-triggered scroll, we let scrollIntoView finish
      // A simple timeout or intersection observer logic below will handle resetting
    }
  }

  function onScrollTo(item: Indexable, index: number) {
    updateGroupIndex(index)
    const target = groupRefs.current[index]
    target?.scrollIntoView({ behavior: 'instant' as any, block: 'start' })
  }

  function initObserver() {
    if (observerRef.current) {
      observerRef.current.disconnect()
    }

    if (!scrollContainerRef.current) return
    if (typeof IntersectionObserver === 'undefined') return

    // Set up the intersection observer
    observerRef.current = new IntersectionObserver(
      (entries) => {
        // If we are currently executing a click-scroll, ignore observer updates
        if (isClickScrollingRef.current) {
          // Reset the lock once the target elements stabilize
          const isTargetIntersecting = entries.some(
            (entry) =>
              entry.isIntersecting &&
              groupRefs.current[groupIndexRef.current] === entry.target
          )
          if (isTargetIntersecting) {
            isClickScrollingRef.current = false
          }
          return
        }

        // Find the group that is most visible at the top of the container
        for (const entry of entries) {
          if (entry.isIntersecting) {
            // Find the index of the intersecting element
            const indexStr = Object.keys(groupRefs.current).find(
              (key) => groupRefs.current[Number(key)] === entry.target
            )
            if (indexStr !== undefined) {
              updateGroupIndex(Number(indexStr))
              break
            }
          }
        }
      },
      {
        root: scrollContainerRef.current,
        // Trigger when the header is within the top portion of the view
        rootMargin: '0px 0px -50% 0px',
        threshold: 0,
      }
    )

    // Observe all group
    Object.values(groupRefs.current).forEach((groupEl) => {
      observerRef.current?.observe(groupEl)
    })
  }

  useEffect(() => {
    loadRecentEmojis()
    initObserver()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    // Equivalent of `watch(visibleGroups)` resetting groupRefs then nextTick(initObserver)
    const length = visibleGroups.length
    Object.keys(groupRefs.current).forEach((key) => {
      if (Number(key) >= length) {
        delete groupRefs.current[Number(key)]
      }
    })
    initObserver()
    return () => {
      observerRef.current?.disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, searchResults, recentEmojis, query, emojiItems])

  return (
    <section
      className={cx('o-emoji-select', className)}
      style={style}
      {...rest}
    >
      {enableSearch ? (
        <div className="search">
          <OInput
            value={value}
            onChange={(nextValue) => {
              setValue(nextValue)
              onSearch(nextValue)
            }}
            type="text"
            placeholder={tr('label.search')}
            clearable
            prefix={<OIcon name="search" className="o-tips" />}
          />
        </div>
      ) : null}

      <section
        ref={scrollContainerRef}
        className="groups o-scroll"
        onScroll={onScroll}
      >
        {visibleGroups.map((group: Indexable, i: number) => (
          <div
            key={`group-${i}`}
            ref={(el) => setGroupRef(el, i)}
            className="group"
            style={{ display: group.emojis?.length ? undefined : 'none' }}
          >
            <header>{tr(`emojiGroup.${group.slug?.split('_')[0]}`)}</header>
            <section className="items">
              {group.emojis?.map((item: Indexable, j: number) => (
                <div key={`item-${j}`}>
                  <div className="item" onClick={() => onSelected(item)}>
                    {item.emoji}
                  </div>
                </div>
              ))}
            </section>
          </div>
        ))}

        {!isNotEmpty ? (
          <div className="groups-empty">{tr('label.noResults')}</div>
        ) : null}
      </section>

      {isNotEmpty ? (
        <section className="group-icons">
          {visibleGroups.map((group: Indexable, i: number) => (
            <OTooltip
              key={`target-${i}`}
              delay={300}
              placement="bottom"
              trigger={
                <div
                  className={cx('item', { active: groupIndex === i })}
                  onClick={() => onScrollTo(group, i)}
                  style={{
                    display: group.emojis?.length ? undefined : 'none',
                  }}
                >
                  <OIcon
                    name={(emojiGroupIcons as Indexable)[group.slug]}
                  />
                </div>
              }
            >
              {tr(`emojiGroup.${group.slug?.split('_')[0]}`)}
            </OTooltip>
          ))}
        </section>
      ) : null}
    </section>
  )
}

OEmojiSelect.displayName = 'OEmojiSelect'

export default OEmojiSelect

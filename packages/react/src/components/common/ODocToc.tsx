import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type { Editor } from '@tiptap/core'
import { OBtn } from '../ui/OBtn'
import { OPopover } from '../ui/OPopover'
import { OScrollArea } from './OScrollArea'
import useI18n from '../../hooks/useI18n'
import useEditorRefresh from '../../hooks/useEditorRefresh'
import { cx } from '../../utils'
import './ODocToc.scss'

export interface ODocTocHeading {
  id: string
  text: string
  level: number
}

export interface ODocTocHandle {
  /**
   * Find the closest heading when scrolls.
   *
   * @param event
   */
  onScroll: (event: Event) => void
  /**
   * Heading list
   */
  readonly headings: ODocTocHeading[]
}

export interface ODocTocProps {
  /**
   * Editor instance
   */
  editor?: Editor
  trigger?: string
  /**
   * Show as button
   */
  button?: boolean
  /**
   * The max level of heading should be shown
   */
  maxLevel?: 2 | 3
  maxHeight?: string
  /** Vue `#title` slot */
  title?: ReactNode
  className?: string
  /**
   * Emit when content scrolling
   */
  onDocScroll?: (event: Event) => void
  onHeadingClick?: (heading: Indexable) => void
}

export const ODocToc = forwardRef<ODocTocHandle, ODocTocProps>(
  function ODocToc(
    {
      editor,
      trigger = 'mouseenter focus',
      button = false,
      maxLevel = 3,
      maxHeight = '80vh',
      title,
      className,
      onDocScroll,
      onHeadingClick,
    },
    ref
  ) {
    const { tr } = useI18n()
    // Re-render when editor state changes (Vue's reactive editor.state)
    useEditorRefresh(editor)

    const [headings, setHeadings] = useState<ODocTocHeading[]>([])
    const [selectedHeading, setSelectedHeading] = useState('')

    const headingsRef = useRef<ODocTocHeading[]>([])
    headingsRef.current = headings
    const editorRef = useRef<Editor | undefined>(editor)
    editorRef.current = editor
    const onDocScrollRef = useRef(onDocScroll)
    onDocScrollRef.current = onDocScroll

    /**
     * Build heading list
     *
     * It depends on heading block's data-id attribute, which is supported by unique-id extension.
     */
    function onUpdate() {
      const list: ODocTocHeading[] = []
      editorRef.current?.state.doc.descendants((node) => {
        if (['heading', 'toggleHead'].includes(node.type.name)) {
          const id = node.attrs['id']
          const level = node.attrs.level

          if (level > 0) {
            list.push({
              level: level,
              text: node.textContent,
              id,
            })
          }
        }
      })
      headingsRef.current = list
      setHeadings(list)
    }

    /**
     * Find the closest heading when scrolls.
     *
     * @param event
     */
    function onScroll(event: Event) {
      for (const heading of headingsRef.current) {
        if (!heading.text) {
          continue
        }

        const element = document.querySelector(`[data-id="${heading.id}"]`)
        if (!element) continue

        const rect = element.getBoundingClientRect()
        if (rect.top >= 0 && rect.top < window.innerHeight / 2) {
          setSelectedHeading(heading.id)
          break
        }
      }
      onDocScrollRef.current?.(event)
    }

    /**
     * Scroll to specific heading.
     * @param heading
     */
    function onClick(heading: Indexable) {
      setSelectedHeading(heading.id)
      const element = document.querySelector(`[data-id="${heading.id}"]`)
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }

      onHeadingClick?.(heading as any)
    }

    useImperativeHandle(ref, () => ({
      onScroll,
      get headings() {
        return headingsRef.current
      },
    }))

    /**
     * Watch editor changes and initialize listeners.
     */
    useEffect(() => {
      /**
       * Listen to the scroll event of editor's container
       *
       * If scroll on editorContainer doesn't work, use exposed onScroll directly.
       * e.g: tocRef.current?.onScroll(event)
       */
      setSelectedHeading(window.location.hash)
      const onUpdateHandler = () => onUpdate()
      editor?.on('update', onUpdateHandler)

      let editorContainer: Element | null = null
      const timer = setTimeout(() => {
        const editorElement = document.querySelector('.yiitap')
        editorContainer = editorElement?.parentElement ?? null
        editorContainer?.addEventListener('scroll', onScroll)
        onUpdate()
      }, 0)

      return () => {
        clearTimeout(timer)
        editor?.off('update', onUpdateHandler)
        editorContainer?.removeEventListener('scroll', onScroll)
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [editor])

    if (headings.length === 0) return null

    return (
      <section className={cx('o-doc-toc toc', className)}>
        <OPopover
          tippyClass="o-toc-popover"
          placement="left-start"
          triggerMode={trigger}
          offset={[0, -50]}
          delay={0}
          duration={100}
          trigger={
            button ? (
              <OBtn icon="menu" />
            ) : (
              <div className="mini-view">
                <ul className="toc__list">
                  {headings.map((heading, index) =>
                    heading.level <=
                    Math.max(Math.min(maxLevel, 3), 2) ? (
                      <li
                        key={index}
                        className={cx(
                          'toc__item',
                          selectedHeading === heading.id ? 'selected' : '',
                          `toc__item--${heading.level}`
                        )}
                      ></li>
                    ) : null
                  )}
                </ul>
              </div>
            )
          }
        >
          <OScrollArea maxHeight={maxHeight}>
            <div className="main-view">
              <div className="toc__title">{tr('label.toc')}</div>
              {title}
              <ul className="toc__list">
                {headings.map((heading, index) => (
                  <li
                    key={index}
                    className={cx('toc__item', `toc__item--${heading.level}`)}
                  >
                    <span
                      className={cx('heading', {
                        selected: selectedHeading === heading.id,
                      })}
                      onClick={() => onClick(heading)}
                    >
                      {heading.text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </OScrollArea>
        </OPopover>
      </section>
    )
  }
)

ODocToc.displayName = 'ODocToc'

export default ODocToc

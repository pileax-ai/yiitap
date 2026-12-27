/**
 * @see https://tiptap.dev/docs/editor/extensions/functionality/bubblemennu
 */
import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type ComponentType,
} from 'react'
import { Editor, getMarkRange, isTextSelection } from '@tiptap/core'
import { BubbleMenu } from '@tiptap/react/menus'
import {
  InlinePlaceholderKey,
  type InlinePlaceholderMeta,
} from '@yiitap/extension-placeholder'
import { getComponent } from '../menu'
import useI18n from '../../hooks/useI18n'
import { useTheme, useEditorRefresh } from '../../hooks'
import {
  DefaultBubble,
  ImageBubble,
  ImageLinkBubble,
  InlineMathBubble,
  LinkBubble,
  TableBubble,
  TableLinkBubble,
} from '../../constants/menu'
import { ODivider } from '../ui/ODivider'
import { OMenubarBtn } from '../common/OMenubarBtn'
import { OAiMenu } from './OAiMenu'
import { OInlineMathMenu } from './OInlineMathMenu'
import type { AiOptions } from '@yiitap/core'
import { cx } from '../../utils'
import './OBubbleMenu.scss'

export interface OBubbleMenuProps {
  editor: Editor
  menu?: any[]
  tableToolbar?: any[]
  menuClass?: string
  aiOptions?: AiOptions
  className?: string
}

export function OBubbleMenu({
  editor,
  menu = [],
  menuClass = '',
  aiOptions,
  className,
}: OBubbleMenuProps) {
  const { tr } = useI18n()
  useTheme()
  const refresh = useEditorRefresh(editor)

  const [backToMain, setBackToMain] = useState(false)
  const [showAi, setShowAi] = useState(false)
  const [aiConfirmed, setAiConfirmed] = useState(false)

  const inlineMathActive = editor.isActive('inlineMath')

  const pluginState = InlinePlaceholderKey.getState(editor.state) as
    { active: InlinePlaceholderMeta | null } | undefined
  const isInlinePlaceholderActive = !!pluginState?.active

  const isLinkSelected = isLinkSelection(editor.state.tr.selection)

  const showBack =
    !backToMain &&
    !editor?.isActive('image') &&
    (isLinkSelected || inlineMathActive)

  const showInlineMath = isInlinePlaceholderActive || inlineMathActive

  let dynamicMenu: any[] = menu
  if (!backToMain) {
    if (editor?.isActive('image')) {
      dynamicMenu = isLinkSelected ? ImageLinkBubble : ImageBubble
    } else if (editor?.isActive('table')) {
      dynamicMenu = TableBubble
      if (isLinkSelected) {
        dynamicMenu = TableLinkBubble
      }
    } else if (isLinkSelected) {
      dynamicMenu = LinkBubble
    } else if (editor?.isActive('inlineMath')) {
      dynamicMenu = InlineMathBubble
    }
  }
  if (dynamicMenu.length === 0) {
    dynamicMenu = DefaultBubble
  }

  function onBackToMain() {
    setBackToMain(true)
  }

  function onClick(item: string) {
    if (item === 'ai') {
      setShowAi(true)
    }
  }

  function onAiConfirm() {
    setAiConfirmed(true)
  }

  function isLinkSelection(selection: any) {
    const { schema } = editor
    const linkType = schema.marks.link
    if (!linkType) return false
    if (!selection) return false

    const { $from, $to } = selection
    const range = getMarkRange($from, linkType)
    if (!range) return false
    return true
  }

  // Refs to keep the plugin callbacks stable while reading the latest state.
  const latestRef = useRef({ editor, aiConfirmed })
  latestRef.current = { editor, aiConfirmed }

  const shouldShow = useCallback((args: any) => {
    const { editor, aiConfirmed } = latestRef.current
    const { element, view, state, from, to } = args
    const { doc, selection } = state
    const { empty } = selection
    const isEmptyTextBlock =
      !doc.textBetween(from, to).length && isTextSelection(state.selection)

    const placeholderState = InlinePlaceholderKey.getState(editor.state) as
      { active: InlinePlaceholderMeta | null } | undefined
    if (placeholderState?.active) return true
    if (editor.isActive('inlineMath')) return true
    if (!view.hasFocus() || empty || aiConfirmed) {
      return false
    }
    if (isEmptyTextBlock) {
      if (editor.isActive('link') && !editor.isActive('image')) {
        return false
      }
    }

    const includeNodes = ['image']
    const excludeNodes = ['image', 'toc', 'video', 'model-viewer']
    const node = selection.node
    const nodeType = node?.type?.name
    if (editor.isActive('codeBlock') || excludeNodes.indexOf(nodeType) >= 0) {
      return false
    }
    if (nodeType && !includeNodes.includes(nodeType)) {
      return false
    }

    return true
  }, [])

  const options = useMemo(
    () => ({
      offset: 10,
      placement: 'bottom-start' as const,
      onShow: () => {
        setBackToMain(false)
        setShowAi(false)
        setAiConfirmed(false)
      },
      onHide: () => {
        setAiConfirmed(false)
      },
    }),
    []
  )

  if (!editor) return null

  return (
    <section>
      <BubbleMenu editor={editor} options={options} shouldShow={shouldShow}>
        {showAi ? (
          <OAiMenu
            editor={editor}
            aiOptions={aiOptions}
            onConfirm={onAiConfirm}
          />
        ) : showInlineMath ? (
          <OInlineMathMenu editor={editor} />
        ) : (
          <section className={cx('tiptap-toolbar', menuClass, className)}>
            {showBack && (
              <>
                <OMenubarBtn
                  icon="arrow_back"
                  tooltip={tr('link.back')}
                  onClick={onBackToMain}
                />
                <ODivider vertical />
              </>
            )}

            {dynamicMenu.map((item: any, index: number) => {
              if (item === 'separator') {
                return <ODivider key={index} vertical />
              }
              if (typeof item === 'string') {
                const Comp = getComponent(item) as ComponentType<any>
                return (
                  <Comp
                    key={index}
                    name={item}
                    editor={editor}
                    onClick={() => onClick(item)}
                  />
                )
              }
              const Comp = item as ComponentType<any>
              return <Comp key={index} editor={editor} />
            })}
          </section>
        )}
      </BubbleMenu>
    </section>
  )
}

OBubbleMenu.displayName = 'OBubbleMenu'

export default OBubbleMenu

/**
 * YiiEditor is a full-featured block-based editor for React.
 */
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { Editor, type FocusPosition, type JSONContent } from '@tiptap/core'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Document from '@tiptap/extension-document'
import { sanitizeNodes, type AiOptions } from '@yiitap/core'

import { OMainMenu } from './menus/OMainMenu'
import { OBubbleMenu } from './menus/OBubbleMenu'
import { OFindMenu } from './menus/OFindMenu'
import { OFloatingMenu } from './menus/OFloatingMenu'
import { OSideMenu } from './menus/OSideMenu'

import useI18n, { setLocale as setGlobalLocale } from '../hooks/useI18n'
import { isExtensionInstalled, cx } from '@yiitap/shared'
import type { SideMenuAddType } from '@yiitap/shared'
import {
  OPlaceholder,
  createExtensionList,
  type ExtensionsProp,
} from '../extensions'
import { YiitapProvider } from '../context'
import { reactNodeViewEditorProps } from '../utils/editorProps'
import './YiiEditor.scss'

export interface SideMenuConfig {
  show: boolean
  add: SideMenuAddType
  addMenuOptions: Record<string, boolean> | null
}

export interface CollabConfig {
  enabled: boolean
}

export interface YiiEditorProps {
  /**
   * Initial content. This can be HTML or JSON.
   */
  content?: string | JSONContent | object
  /**
   * Set first block as title.
   */
  title?: boolean
  /**
   * Determines if users can write into the editor.
   */
  editable?: boolean
  /**
   * Force the cursor to jump in the editor on initialization.
   */
  autofocus?: FocusPosition
  /**
   * Set the locale of the editor
   */
  locale?: string
  /**
   * By default, Yiitap is in light mode, you can set it to dark mode.
   */
  darkMode?: boolean
  /**
   * Show main menu or not.
   */
  showMainMenu?: boolean
  /**
   * Show bubble menu or not.
   */
  showBubbleMenu?: boolean
  /**
   * Show find and replace menu or not.
   */
  showFindMenu?: boolean
  /**
   * Show floating menu or not.
   */
  showFloatingMenu?: boolean
  /**
   * Side menu config
   */
  sideMenu?: SideMenuConfig
  /**
   * Show side node or not.
   */
  showSideNode?: boolean
  /**
   * Configure the list of extensions you want to enable.
   */
  extensions?: ExtensionsProp[]
  /**
   * Configure the list of menu items you want to enable in main menu.
   */
  mainMenu?: any[]
  /**
   * Configure the list of menu items you want to enable in table menu.
   */
  tableMenu?: any[]
  /**
   * Configure the list of menu items you want to enable in bubble menu.
   */
  bubbleMenu?: any[]
  /**
   * Configure the list of menu items you want to enable in floating menu.
   */
  floatingMenu?: any[]
  /**
   * Set the page view of the editor.
   */
  pageView?: 'page' | 'full'
  aiOptions?: AiOptions
  /**
   * Collab config.
   */
  collab?: CollabConfig
  /**
   * Heading collapsible.
   */
  collapsible?: boolean
  /** Main toolbar left area (Vue slot `toolbar-left`) */
  toolbarLeft?: ReactNode
  /** Main toolbar right area (Vue slot `toolbar-right`) */
  toolbarRight?: ReactNode
  /** Default slot rendered after the editor content */
  children?: ReactNode
  /**
   * Emit when editor is fully initialized and ready.
   */
  onCreate?: (editor: Editor) => void
  /**
   * Emit when content transaction.
   */
  onTransaction?: (payload: { editor: Editor; transaction: object }) => void
  /**
   * Emit when content updates.
   */
  onUpdate?: (payload: { editor: Editor }) => void
  className?: string
}

export interface YiiEditorHandle {
  /**
   * Editor instance.
   */
  editor: Editor | null
  /**
   * Whether in dark mode
   */
  darkMode: boolean
  /**
   * Current locale
   */
  locale: string
}

export const YiiEditor = forwardRef<YiiEditorHandle, YiiEditorProps>(
  function YiiEditor(
    {
      content = '',
      title = false,
      editable = true,
      autofocus = false,
      locale = 'en',
      darkMode = false,
      showMainMenu = false,
      showBubbleMenu = false,
      showFindMenu = false,
      showFloatingMenu = false,
      sideMenu = { show: true, add: 'menu', addMenuOptions: null },
      extensions = [],
      mainMenu = [],
      bubbleMenu = [],
      floatingMenu = [],
      pageView = 'page',
      aiOptions,
      collab = { enabled: false },
      collapsible = false,
      toolbarLeft,
      toolbarRight,
      children,
      onCreate,
      onTransaction,
      onUpdate,
      className,
    },
    ref
  ) {
    const { tr } = useI18n()
    const trRef = useRef(tr)
    trRef.current = tr

    const [darkModeAlt, setDarkModeAlt] = useState(darkMode)
    const [isEditable, setIsEditable] = useState(editable)
    const [localeAlt, setLocaleAlt] = useState(locale)
    const [aiOptionsAlt, setAiOptionsAlt] = useState<AiOptions | undefined>(
      aiOptions
    )
    const readyRef = useRef(false)
    const editorInstanceRef = useRef<Editor | null>(null)

    const customExtensions = useMemo(() => {
      return buildExtensions()
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [extensions, title, collab?.enabled])

    const sanitizedContent = useMemo(() => {
      let value: any = content
      if (null !== value && typeof value === 'object') {
        value = sanitizeNodes(value, customExtensions)
      }
      return value
    }, [content, customExtensions])

    // NOTE: `immediatelyRender: false` is required for React StrictMode.
    // With `immediatelyRender: true`, @tiptap/react creates a second editor
    // instance during the StrictMode double render and destroys it afterwards.
    // Both instances emit `create`, so consumers listening to `onCreate` could
    // end up with the destroyed instance (dead toolbar buttons, no active
    // state). Callbacks are also filtered by the live instance as a safeguard.
    const editor = useEditor({
      editable,
      content: sanitizedContent,
      autofocus,
      extensions: customExtensions,
      editorProps: reactNodeViewEditorProps,
      immediatelyRender: false,
      onCreate: ({ editor: ed }) => {
        if (ed !== editorInstanceRef.current) return
        readyRef.current = true
        onCreate?.(ed)
      },
      onUpdate: ({ editor: ed }) => {
        if (ed !== editorInstanceRef.current) return
        if (!readyRef.current) return
        onUpdate?.({ editor: ed })
      },
      onTransaction: ({ editor: ed, transaction }) => {
        if (ed !== editorInstanceRef.current) return
        onTransaction?.({ editor: ed, transaction })
      },
    }) as Editor | null
    editorInstanceRef.current = editor

    useEffect(() => {
      setDarkModeAlt(darkMode)
    }, [darkMode])

    useEffect(() => {
      setLocaleAlt(locale)
      setGlobalLocale(locale)
      editor?.view.dispatch(editor.view.state.tr)
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [locale])

    useEffect(() => {
      setAiOptionsAlt(aiOptions)
    }, [aiOptions])

    useEffect(() => {
      editor?.setEditable(editable)
      setIsEditable(editable)
    }, [editable, editor])

    useEffect(() => {
      setGlobalLocale(locale)
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    function buildExtensions() {
      const list: any[] = []

      // Default blocks
      if (title) {
        list.push(
          Document.extend({
            content: 'heading block*',
          })
        )
      } else {
        list.push(Document)
      }
      list.push(
        OPlaceholder.configure({
          includeChildren: true,
          placeholder: ({ editor: ed, node, pos }: any) => {
            const $pos = ed.state.doc.resolve(pos)

            // Do NOT show inside table
            for (let d = $pos.depth; d > 0; d--) {
              const ancestorName = $pos.node(d).type.name
              if (
                ['tableCell', 'tableHeader', 'table'].includes(ancestorName)
              ) {
                return ''
              }
            }

            const tr = trRef.current
            if (['heading', 'toggleHead'].includes(node.type.name)) {
              const level = node.attrs.level
              return pos > 0
                ? level > 0
                  ? `H${level}`
                  : tr('editor.toggle')
                : tr('label.untitled')
            } else if (node.type.name === 'paragraph') {
              const isSlashActive =
                isExtensionInstalled(ed, 'slash-command') ||
                isExtensionInstalled(ed, 'slash-zh-command')
              return isSlashActive ? tr('label.typeForCommands') : ''
            } else {
              return ''
            }
          },
        })
      )
      list.push(
        StarterKit.configure({
          dropcursor: {
            width: 5,
            color: 'skyblue',
            class: 'yiitap-dropcursor',
          },
          codeBlock: false,
          document: false,
          horizontalRule: false,
          link: false,
          blockquote: false,
          trailingNode: title
            ? { node: 'paragraph', notAfter: ['paragraph', 'heading'] }
            : { notAfter: [] },
          undoRedo: collab?.enabled
            ? false
            : { depth: 100, newGroupDelay: 500 },
        })
      )

      // User custom extensions
      if (extensions.includes('OToggleBlock')) {
        const filterExtensions = extensions.filter(
          (item) => item !== 'OToggleBlock'
        )
        const userExtensions = createExtensionList([
          ...filterExtensions,
          {
            name: 'OToggleBlock',
            configure: {
              placeholder: () => trRef.current('label.emptyToggle'),
            },
          } as any,
        ])
        list.push(...userExtensions)
      } else {
        const userExtensions = createExtensionList(extensions)
        list.push(...userExtensions)
      }

      return list
    }

    useImperativeHandle(
      ref,
      () => ({
        editor,
        darkMode: darkModeAlt,
        locale: localeAlt,
      }),
      [editor, darkModeAlt, localeAlt]
    )

    if (!editor) return null

    return (
      <YiitapProvider
        value={{
          darkMode: darkModeAlt,
          isEditable,
          locale: localeAlt,
          aiOptions: aiOptionsAlt,
        }}
      >
        <main
          className={cx('yiitap yiitap-editor', className)}
          data-theme={darkModeAlt ? 'dark' : ''}
        >
          {/* Main Menu */}
          {showMainMenu && (
            <OMainMenu
              editor={editor}
              menu={mainMenu}
              className="desktop-only"
              left={toolbarLeft}
              right={toolbarRight}
            />
          )}

          {/* Find and Replace */}
          {showFindMenu && <OFindMenu editor={editor} />}

          {/* Bubble/Floating Menu */}
          {editor.isEditable && showBubbleMenu && (
            <OBubbleMenu
              editor={editor}
              menu={bubbleMenu}
              aiOptions={aiOptionsAlt}
            />
          )}
          {editor.isEditable && showFloatingMenu && (
            <OFloatingMenu editor={editor} menu={floatingMenu} />
          )}
          {editor.isEditable && sideMenu.show && (
            <OSideMenu
              editor={editor}
              add={sideMenu.add}
              addMenuOptions={sideMenu.addMenuOptions}
              title={title}
              collapsible={collapsible}
            />
          )}

          {/* Editor Content */}
          <EditorContent
            className={cx('editor-content', `${pageView}-view`)}
            editor={editor}
          />

          {children}
        </main>
      </YiitapProvider>
    )
  }
)

YiiEditor.displayName = 'YiiEditor'

export default YiiEditor

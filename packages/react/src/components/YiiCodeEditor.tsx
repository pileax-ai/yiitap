/**
 * YiiCodeEditor is a simple code editor for React.
 */
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import { Editor, type FocusPosition, type JSONContent } from '@tiptap/core'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Document from '@tiptap/extension-document'

import useI18n, { setLocale as setGlobalLocale } from '../hooks/useI18n'
import { OCodeBlock, OShortcut, Markdown } from '../extensions'
import { YiitapProvider } from '../context'
import { cx } from '@yiitap/shared'
import { reactNodeViewEditorProps } from '../utils/editorProps'
import './YiiCodeEditor.scss'

export interface YiiCodeEditorProps {
  /**
   * Initial content. This can be HTML or JSON.
   */
  content?: string | JSONContent | object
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
   * Set the page view of the editor.
   */
  pageView?: 'page' | 'full'
  className?: string
  onCreate?: (editor: Editor | null) => void
  onTransaction?: (payload: { editor: Editor; transaction: object }) => void
  onUpdate?: (payload: {
    editor: Editor
    language: string
    code: string
  }) => void
}

export interface YiiCodeEditorHandle {
  editor: Editor | null
  darkMode: boolean
  locale: string
}

export const YiiCodeEditor = forwardRef<
  YiiCodeEditorHandle,
  YiiCodeEditorProps
>(function YiiCodeEditor(
  {
    content = '',
    editable = true,
    autofocus = false,
    locale = 'en',
    darkMode = false,
    pageView = 'page',
    className,
    onCreate,
    onTransaction,
    onUpdate,
  },
  ref
) {
  const { tr } = useI18n()
  const trRef = useRef(tr)
  trRef.current = tr

  const [darkModeAlt, setDarkModeAlt] = useState(darkMode)
  const [isEditable, setIsEditable] = useState(editable)
  const [localeAlt, setLocaleAlt] = useState(locale)
  const readyRef = useRef(false)
  const editorInstanceRef = useRef<Editor | null>(null)

  function buildExtensions() {
    const extensions: any[] = []

    // Default blocks
    extensions.push(
      Document.extend({
        content: 'codeBlock',
      })
    )
    extensions.push(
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
        trailingNode: false,
        undoRedo: { depth: 100, newGroupDelay: 500 },
      })
    )

    // Code
    extensions.push(...[Markdown, OCodeBlock, OShortcut])

    return extensions
  }

  // See the note in YiiEditor: `immediatelyRender: false` avoids a throwaway
  // duplicate editor instance under React StrictMode.
  const editor = useEditor({
    editable,
    content,
    autofocus,
    extensions: buildExtensions(),
    editorProps: reactNodeViewEditorProps,
    immediatelyRender: false,
    onCreate: ({ editor: ed }) => {
      if (ed !== editorInstanceRef.current) return
      readyRef.current = true
      onCreate?.(ed)
    },
    onUpdate: ({ editor: ed }: any) => {
      if (ed !== editorInstanceRef.current) return
      if (!readyRef.current) return

      const codeJson = ed.getJSON().content[0] as JSONContent
      const language = codeJson.attrs?.language || ''
      const code =
        codeJson.content && codeJson.content.length > 0
          ? codeJson.content[0].text
          : ''

      onUpdate?.({ editor: ed, language, code: code as string })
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
    editor?.setEditable(editable)
    setIsEditable(editable)
  }, [editable, editor])

  useEffect(() => {
    setGlobalLocale(locale)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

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
      }}
    >
      <main
        className={cx('yiitap yiitap-code-editor', className)}
        data-theme={darkModeAlt ? 'dark' : ''}
      >
        {/* Editor Content */}
        <EditorContent
          className={cx('editor-content', `${pageView}-view`)}
          editor={editor}
        />
      </main>
    </YiitapProvider>
  )
})

YiiCodeEditor.displayName = 'YiiCodeEditor'

export default YiiCodeEditor

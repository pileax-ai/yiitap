import { useEffect, useMemo, useRef, useState } from 'react'
import '@google/model-viewer'
import 'katex/dist/katex.min.css'
import {
  DefaultBlockMenuOptions,
  OFindMenu,
  ODocToc,
  OEncryptionKit,
  OIcon,
  OMainMenu,
  OStarterKit,
  OAiBlock,
  OUploadManager,
  YiiEditor,
  createSlashSuggestion,
  removeHtmlAttributes,
  cx,
  type AiOptions,
  type Editor,
  type ExtensionsProp,
  type SideMenuAddType,
  type YiiEditorHandle,
} from '@yiitap/react'
import { SupportLanguages } from '@yiitap/i18n'
import { HocuspocusProvider } from '@hocuspocus/provider'
import * as Y from 'yjs'
import reactPkg from '../../../../packages/react/package.json'
import { getData } from '@/data'
import useAi from '@/hooks/useAi'
import { menuItems } from '@/constants/menu'
import { Link } from '@/router'
import VersionBadge from '@/components/VersionBadge'
import Switch from '@/components/Switch'
import { ODatabaseBlock } from '@/editor/extensions'
import './Demo.scss'

interface DocTocHandle {
  onScroll: (event: Event) => void
}

const DEBUG = true

const SOURCE_LIST = [
  { label: 'Default', value: 'default' },
  { label: 'Empty', value: 'empty' },
  { label: 'Callout', value: 'callout' },
  { label: 'Code Block', value: 'codeBlock' },
  { label: 'Encrypted Block', value: 'encryptedBlock' },
  { label: 'Diagram', value: 'diagram' },
  { label: 'Audio', value: 'audio' },
  { label: 'Image', value: 'image' },
  { label: 'Media', value: 'media' },
  { label: 'ModelViewer', value: 'modelViewer' },
  { label: 'MultiColumn', value: 'multiColumn' },
  { label: 'Table', value: 'table' },
  { label: 'Toggle Block', value: 'toggleBlock' },
  { label: 'JSON', value: 'json' },
]

const AI_PROVIDERS = [
  { label: 'OpenAI', value: 'openai', baseURL: '' },
  {
    label: 'DeepSeek',
    value: 'deepseek',
    baseURL: 'https://api.deepseek.com/v1',
  },
  { label: 'Custom', value: 'custom', baseURL: '' },
]

const MAIN_MENU = [
  'bold',
  'italic',
  'text-format-dropdown',
  'separator',
  'heading',
  'font-family',
  'text-color-dropdown',
  'color',
  'background-color',
  'highlight',
  'clearFormat',
  'separator',
  'align-dropdown',
  'separator',
  'horizontalRule',
  'blockquote',
  'details',
  'toggle-list',
  'list-dropdown',
  'codeBlock',
  'table',
  'callout',
  'emoji',
  'aiBlock',
  'separator',
  'modelViewer',
  'extension-dropdown',
]

const SIDE_MENU = {
  show: true,
  add: 'menu' as SideMenuAddType,
  addMenuOptions: {
    ...DefaultBlockMenuOptions,
    modelViewer: false,
  },
}

function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function writeStorage(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // ignore
  }
}

function initialSource(): string {
  try {
    const params = new URLSearchParams(window.location.search)
    const s = params.get('source')
    if (s && SOURCE_LIST.find((i) => i.value === s)) return s
  } catch {
    // ignore
  }
  return readStorage('yiitap.source') || 'default'
}

export default function Demo() {
  const { aiOption, setAiOption, onStreamingChatCompletion } = useAi()

  const yiiEditorRef = useRef<YiiEditorHandle | null>(null)
  const tocRef = useRef<DocTocHandle | null>(null)
  // Keeps the latest document across the readonly remount (see onToggleEditable)
  const contentOverrideRef = useRef<any>(null)

  const [editor, setEditor] = useState<Editor | null>(null)
  const [locale, setLocale] = useState(
    () => readStorage('yiitap.locale') || 'en-US'
  )
  const [darkMode, setDarkMode] = useState(false)
  const [editable, setEditable] = useState(true)
  const [headingCollapsible, setHeadingCollapsible] = useState(true)
  const [source, setSource] = useState(initialSource)
  const [showDrawer, setShowDrawer] = useState(false)

  // Collaboration
  const [ydoc, setYdoc] = useState<Y.Doc | null>(null)
  const [hpProvider, setHpProvider] = useState<HocuspocusProvider | null>(null)
  const ydocRef = useRef<Y.Doc | null>(null)
  const hpProviderRef = useRef<HocuspocusProvider | null>(null)

  const [collaboration, setCollaboration] = useState(
    () => readStorage('yiitap.collaboration') === 'true'
  )
  const [documentName, setDocumentName] = useState(
    'note@2b590c99-18ad-45bb-a4dd-d1ebdf2adcb3'
  )
  const [providerUrl, setProviderUrl] = useState('ws://localhost:9621')
  const [providerToken, setProviderToken] = useState(
    () => readStorage('yiitap.token') || ''
  )
  const [collabReady, setCollabReady] = useState(false)

  const headingCollapsibleRef = useRef(headingCollapsible)
  headingCollapsibleRef.current = headingCollapsible

  const aiOptions = useMemo<AiOptions>(
    () => ({
      provider: {
        provider: aiOption.provider,
      },
      onStreamingChatCompletion: onStreamingChatCompletion,
    }),
    [aiOption.provider, onStreamingChatCompletion]
  )

  const extensions: ExtensionsProp[] = useMemo(() => {
    const list: ExtensionsProp[] = [
      OStarterKit.configure({
        UniqueID: true,
        OContentGuard: true,
        OSlash: {
          suggestion: createSlashSuggestion({}),
        },
      }),
      OAiBlock.configure(aiOptions as any),
      ODatabaseBlock,
      OEncryptionKit.configure({
        OEncryptionMeta: true,
        OEncryptedBlock: true,
        OEncryptedText: false,
      }),
      OUploadManager.configure({
        onUpload: onUpload,
      } as any),
      {
        name: 'OCollapsibleHeading',
        configure: {
          enabled: () => headingCollapsibleRef.current,
        },
      } as any,
      'FindAndReplace',
      'InlineMath',
      'Markdown',
      'OAudio',
      'OColon',
      'OBlockMath',
      'OColorHighlighter',
      // 'ODetails',
      'OEmbed',
      'OImage',
      'OModelViewer',
      'OMultiColumn',
      'OShortcut',
      'OToggleBlock',
      'OVideo',
    ]
    if (collabReady && ydoc && hpProvider) {
      list.push(
        {
          name: 'Collaboration',
          configure: {
            document: ydoc,
          },
        } as any,
        {
          name: 'CollaborationCaret',
          configure: {
            provider: hpProvider,
            user: {
              name: 'User Name',
              color: '#f783ac',
            },
          },
        } as any
      )
    }
    return list
  }, [aiOptions, collabReady, ydoc, hpProvider])

  // NOTE: toggling `editable` remounts the editor on purpose.
  // The readonly state disables the callout popover (`disable={!isEditable}`)
  // in @yiitap/react, which unmounts a DOM node that tippy.js has reparented
  // into its popper (React then throws NotFoundError on removeChild).
  // Remounting the whole editor avoids unmounting that popover in place.
  const editorKey = `${collaboration ? 'collaboration' : 'normal'}-${
    editable ? 'editable' : 'readonly'
  }`

  const content = useMemo(() => {
    return getData(source, locale as 'en')
  }, [source, locale])

  const liveEditor = editor && !editor.isDestroyed ? editor : null

  // ----------------------------------------------------------------
  // init & persistence
  // ----------------------------------------------------------------
  useEffect(() => {
    const savedAiOption = readStorage('yiitap.ai.option')
    if (savedAiOption) {
      try {
        setAiOption(JSON.parse(savedAiOption))
      } catch {
        // ignore
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // locale watcher: reload localized demo content
  const prevLocaleRef = useRef(locale)
  useEffect(() => {
    if (prevLocaleRef.current === locale) return
    prevLocaleRef.current = locale
    contentOverrideRef.current = null
    const editor = yiiEditorRef.current?.editor
    if (!collaboration && editor && !editor.isDestroyed) {
      editor.commands.setContent(getData(source, locale as 'en'), {
        emitUpdate: true,
      })
    }
    writeStorage('yiitap.locale', locale)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale])

  // source watcher: load demo content by source name
  const prevSourceRef = useRef(source)
  useEffect(() => {
    if (prevSourceRef.current === source) return
    prevSourceRef.current = source
    writeStorage('yiitap.source', source)

    contentOverrideRef.current = null
    const editor = yiiEditorRef.current?.editor
    if (!editor || editor.isDestroyed) return

    const sanitizedContent = getData(source, locale as 'en')
    const commands = editor.commands as any
    // Use setContentSafely provided by ContentGuard when available
    if (typeof commands.setContentSafely === 'function') {
      commands.setContentSafely(sanitizedContent, { emitUpdate: true })
    } else {
      editor.commands.setContent(sanitizedContent, { emitUpdate: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source])

  // heading collapsible: trigger re-render of heading views
  const prevHeadingCollapsibleRef = useRef(headingCollapsible)
  useEffect(() => {
    if (prevHeadingCollapsibleRef.current === headingCollapsible) return
    prevHeadingCollapsibleRef.current = headingCollapsible
    const editor = yiiEditorRef.current?.editor
    if (editor && !editor.isDestroyed) {
      editor.view.dispatch(editor.view.state.tr)
    }
  }, [headingCollapsible])

  useEffect(() => {
    writeStorage('yiitap.token', providerToken)
  }, [providerToken])

  useEffect(() => {
    writeStorage('yiitap.ai.option', JSON.stringify(aiOption))
  }, [aiOption])

  // ----------------------------------------------------------------
  // Collaboration
  // ----------------------------------------------------------------
  function destroyCollab() {
    if (hpProviderRef.current) {
      hpProviderRef.current.destroy()
      ydocRef.current?.destroy()
    }
    hpProviderRef.current = null
    ydocRef.current = null
  }

  function resetCollab() {
    destroyCollab()
    setYdoc(null)
    setHpProvider(null)
    setCollabReady(false)
  }

  function initCollab() {
    resetCollab()

    const doc = new Y.Doc()
    const provider = new HocuspocusProvider({
      url: providerUrl,
      name: documentName,
      document: doc,
      token: providerToken,
      onConnect() {
        console.log('Hocuspocus connected')
        setCollabReady(true)
      },
    })
    ydocRef.current = doc
    hpProviderRef.current = provider
    setYdoc(doc)
    setHpProvider(provider)
  }

  function onToggleCollaboration(value: boolean) {
    writeStorage('yiitap.collaboration', `${value}`)
    if (value) {
      setCollaboration(true)
      initCollab()
    } else {
      resetCollab()
      setCollaboration(false)
    }
  }

  useEffect(() => {
    if (collaboration) {
      initCollab()
    }
    return () => {
      destroyCollab()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ----------------------------------------------------------------
  // handlers
  // ----------------------------------------------------------------
  function onToggleDrawer() {
    setShowDrawer((value) => !value)
  }

  function onGithub() {
    window.open('https://github.com/pileax-ai/yiitap', '_blank')
  }

  function onUpload(file: File, _type?: string): Promise<string> {
    return new Promise((resolve, reject) => {
      // Upload mock
      setTimeout(() => {
        try {
          // Create a temporary local URL for the file
          const url = URL.createObjectURL(file)
          resolve(url)
        } catch {
          reject(new Error('Failed to generate mock URL'))
        }
      }, 1000)
    })
  }

  function onUpdate({ editor }: { editor: Editor }) {
    if (import.meta.env.DEV && DEBUG) {
      console.debug(removeHtmlAttributes(editor.getHTML(), '[data-id]'))
      console.debug(editor.getJSON())
    }
  }

  function onScroll(event: React.UIEvent<HTMLElement>) {
    tocRef.current?.onScroll(event.nativeEvent)
  }

  function onDocScroll(_event: Event) {
    // If docScroll event not emitted, use tocRef.current?.onScroll(event) to update toc progress when scrolling.
  }

  function onHeadingClick(heading: any) {
    console.log('heading click', heading)
  }

  function onToggleEditable(value: boolean) {
    const editor = yiiEditorRef.current?.editor
    if (editor && !editor.isDestroyed) {
      contentOverrideRef.current = editor.getJSON()
    }
    setEditable(value)
  }

  function updateAiOption(patch: Partial<AiOption>) {
    setAiOption((prev) => ({ ...prev, ...patch }))
  }

  return (
    <section className={cx('page-demo', { dark: darkMode })}>
      {/* Settings drawer */}
      <aside className={cx('settings-drawer', { show: showDrawer })}>
        <div className="drawer-content">
          <header className="drawer-header">
            <span className="title">Yii Editor</span>
            <button
              type="button"
              className="icon-button"
              onClick={() => setShowDrawer(false)}
            >
              <OIcon name="close" />
            </button>
          </header>
          <div className="drawer-body">
            <h3>General</h3>
            <hr className="drawer-divider" />
            <div className="form-item">
              <label>Language</label>
              <select
                value={locale}
                onChange={(e) => setLocale(e.target.value)}
              >
                {SupportLanguages.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-item">
              <label>Mode</label>
              <Switch
                checked={darkMode}
                checkedLabel="Dark"
                uncheckedLabel="Light"
                onChange={setDarkMode}
              />
            </div>
            <div className="form-item">
              <label>Edit</label>
              <Switch
                checked={editable}
                checkedLabel="Editable"
                uncheckedLabel="Readonly"
                onChange={onToggleEditable}
              />
            </div>
            <div className="form-item">
              <label>Heading Collapsible</label>
              <Switch
                checked={headingCollapsible}
                checkedLabel="Enable"
                uncheckedLabel="Disable"
                onChange={setHeadingCollapsible}
              />
            </div>
            <div className="form-item">
              <label>Collaboration</label>
              <Switch
                checked={collaboration}
                checkedLabel="Enable"
                uncheckedLabel="Disable"
                onChange={onToggleCollaboration}
              />
            </div>
            <div className="form-item">
              <label>Content</label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value)}
              >
                {SOURCE_LIST.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <h3>AI</h3>
            <hr className="drawer-divider" />
            <div className="form-item">
              <label>AI Provider</label>
              <select
                value={aiOption.provider}
                onChange={(e) => updateAiOption({ provider: e.target.value })}
              >
                {AI_PROVIDERS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
            {aiOption.provider === 'custom' && (
              <div className="form-item">
                <label>Base URL</label>
                <input
                  type="text"
                  placeholder="baseURL"
                  value={aiOption.baseURL || ''}
                  onChange={(e) => updateAiOption({ baseURL: e.target.value })}
                />
              </div>
            )}
            <div className="form-item">
              <label>API Key</label>
              <input
                type="password"
                placeholder="apiKey"
                value={aiOption.apiKey || ''}
                onChange={(e) => updateAiOption({ apiKey: e.target.value })}
              />
            </div>

            {collaboration && (
              <>
                <h3>Collaboration</h3>
                <hr className="drawer-divider" />
                <div className="form-item">
                  <label>Document Name</label>
                  <input
                    type="text"
                    placeholder="Document Name"
                    value={documentName}
                    onChange={(e) => setDocumentName(e.target.value)}
                  />
                </div>
                <div className="form-item">
                  <label>Provider URL</label>
                  <input
                    type="text"
                    placeholder="Provider URL"
                    value={providerUrl}
                    onChange={(e) => setProviderUrl(e.target.value)}
                  />
                </div>
                <div className="form-item">
                  <label>Provider Token</label>
                  <input
                    type="text"
                    placeholder="Provider Token"
                    value={providerToken}
                    onChange={(e) => setProviderToken(e.target.value)}
                  />
                </div>
              </>
            )}

            <h3>Pages</h3>
            <hr className="drawer-divider" />
            <ul className="page-links">
              {menuItems.map((item) => (
                <li key={item.key}>
                  <Link
                    to={item.to}
                    onClick={() => {
                      setShowDrawer(false)
                    }}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </aside>

      <section
        className="toolbar-container"
        data-theme={darkMode ? 'dark' : undefined}
      >
        <header>
          <section className="info">
            <div className="logo">
              <a href="https://yiitap.pileax.ai" target="_blank" rel="noreferrer">
                <img src="/logo.png" alt="Logo" />
              </a>
            </div>
            <div className="title">Yiitap</div>
            <div className="version">
              <VersionBadge package="@yiitap/react" version={reactPkg.version} />
            </div>
          </section>
          <section className="actions">
            <button type="button" className="icon-button" onClick={onGithub}>
              <OIcon name="github" />
            </button>
            <button type="button" className="icon-button" onClick={onToggleDrawer}>
              <OIcon name="settings" />
            </button>
          </section>
        </header>
        <div className="toolbar">
          <OMainMenu editor={liveEditor} menu={MAIN_MENU} />
        </div>
      </section>

      <section className="content-container" onScroll={onScroll}>
        <section className="layout page">
          {(!collaboration || collabReady) && (
            <YiiEditor
              key={editorKey}
              ref={yiiEditorRef}
              className="layout-content"
              content={collabReady ? '' : contentOverrideRef.current ?? content}
              locale={locale}
              darkMode={darkMode}
              editable={editable}
              collapsible={headingCollapsible}
              pageView="page"
              showMainMenu={false}
              showBubbleMenu
              showFloatingMenu
              sideMenu={SIDE_MENU}
              mainMenu={MAIN_MENU}
              collab={{ enabled: collaboration }}
              aiOptions={aiOptions}
              extensions={extensions}
              onCreate={(ed) => setEditor(ed)}
              onUpdate={onUpdate}
            />
          )}

          <aside className="layout-right">
            <div className="sticky-top">
              {liveEditor && <OFindMenu editor={liveEditor} />}
              {liveEditor && (
                <ODocToc
                  ref={tocRef as any}
                  editor={liveEditor}
                  maxLevel={3}
                  onDocScroll={onDocScroll}
                  onHeadingClick={onHeadingClick}
                />
              )}
            </div>
          </aside>
        </section>
      </section>
    </section>
  )
}

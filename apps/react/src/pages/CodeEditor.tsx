import { useEffect, useRef, useState } from 'react'
import 'katex/dist/katex.min.css'
import {
  YiiCodeEditor,
  OIcon,
  removeHtmlAttributes,
  cx,
  type Editor,
  type YiiCodeEditorHandle,
} from '@yiitap/react'
import { SupportLanguages } from '@yiitap/i18n'
import reactPkg from '../../../../packages/react/package.json'
import VersionBadge from '@/components/VersionBadge'
import Switch from '@/components/Switch'
import { Link } from '@/router'
import { menuItems } from '@/constants/menu'
import './CodeEditor.scss'

const DEBUG = true

const CODE_CONTENT =
  '<pre><code class="language-javascript">console.log(\'Hello World\')\n' +
  '\n' +
  'const menuOptions = []</code></pre>'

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

export default function CodeEditor() {
  const yiiEditorRef = useRef<YiiCodeEditorHandle | null>(null)

  const [locale, setLocale] = useState(
    () => readStorage('yiitap.locale') || 'en-US'
  )
  const [darkMode, setDarkMode] = useState(false)
  const [editable, setEditable] = useState(true)
  const [showDrawer, setShowDrawer] = useState(false)

  useEffect(() => {
    writeStorage('yiitap.locale', locale)
  }, [locale])

  function onToggleDrawer() {
    setShowDrawer((value) => !value)
  }

  function onGithub() {
    window.open('https://github.com/pileax-ai/yiitap', '_blank')
  }

  function onUpdate({
    editor,
    language,
    code,
  }: {
    editor: Editor
    language: string
    code: string
  }) {
    if (import.meta.env.DEV && DEBUG) {
      console.debug(removeHtmlAttributes(editor.getHTML(), '[data-id]'))
      console.debug(editor.getJSON())
      console.debug('language', language, 'code', code)
    }
  }

  return (
    <section className={cx('page-code-editor', { dark: darkMode })}>
      {/* Settings drawer */}
      <aside className={cx('settings-drawer', { show: showDrawer })}>
        <div className="drawer-content">
          <header className="drawer-header">
            <span className="title">Yii Code Editor</span>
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
                onChange={setEditable}
              />
            </div>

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
              <Link to="/">
                <img src="/logo.png" alt="Logo" />
              </Link>
            </div>
            <div className="title">Yiitap Code</div>
            <div className="version">
              <VersionBadge
                package="@yiitap/react"
                version={reactPkg.version}
              />
            </div>
          </section>
          <section className="actions">
            <button type="button" className="icon-button" onClick={onGithub}>
              <OIcon name="github" />
            </button>
            <button
              type="button"
              className="icon-button"
              onClick={onToggleDrawer}
            >
              <OIcon name="settings" />
            </button>
          </section>
        </header>
      </section>

      <section className="content-container">
        <section className="layout page">
          <YiiCodeEditor
            ref={yiiEditorRef}
            className="layout-content"
            locale={locale}
            darkMode={darkMode}
            editable={editable}
            content={CODE_CONTENT}
            autofocus
            pageView="page"
            onUpdate={onUpdate}
          />
        </section>
      </section>
    </section>
  )
}

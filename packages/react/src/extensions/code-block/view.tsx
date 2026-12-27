/**
 * @see https://mermaid.js.org/config/schema-docs/config.html
 */
import { useEffect, useRef, useState } from 'react'
import { NodeViewContent, type ReactNodeViewProps } from '@tiptap/react'
import mermaid from 'mermaid'
import elkLayouts from '@mermaid-js/layout-elk'
import { copyToClipboard } from '@yiitap/core'
import { OCodeBlockDownloadDropdown } from '../../components/buttons/OCodeBlockDownloadDropdown'
import { OCodeBlockViewDropdown } from '../../components/buttons/OCodeBlockViewDropdown'
import { OLanguageDropdown } from '../../components/common/OLanguageDropdown'
import { OMenubarBtn } from '../../components/common/OMenubarBtn'
import { ONodeView } from '../../components/common/ONodeView'
import { ODialog } from '../../components/ui/ODialog'
import { ODiagramViewer } from '../../components/ui/ODiagramViewer'
import { Languages } from '../../constants/language'
import { uuid } from '../../utils/uuid'
import { cx } from '../../utils'
import useCommon from '../../hooks/useCommon'
import useI18n from '../../hooks/useI18n'
import useTheme from '../../hooks/useTheme'
import useTiptap from '../../hooks/useTiptap'
import type { DialogOption } from '../../types/types'
import './view.scss'

mermaid.registerLayoutLoaders(elkLayouts)
const mermaidConfig = {
  layout: 'elk',
  elk: {
    // mergeEdges: true,
    // nodePlacementStrategy: 'NETWORK_SIMPLEX',
    // cycleBreakingStrategy: 'GREEDY',
    // forceNodeModelOrder: true,
    // considerModelOrder: 'true'
  },
  flowchart: {
    curve: 'bumpY',
  },
} as any

export function View(props: ReactNodeViewProps) {
  const { node, updateAttributes } = props
  const { commonDownload } = useCommon()
  const { tr } = useI18n()
  const { darkMode } = useTheme()
  const { isEditable } = useTiptap()

  const nodeRef = useRef(node)
  nodeRef.current = node

  const [copyIcon, setCopyIcon] = useState('content_copy')
  const [dialogOptions, setDialogOptions] = useState<DialogOption>({
    show: false,
    fullscreen: false,
  })
  const [preview, setPreview] = useState('')
  const [html, setHtml] = useState('')

  // mermaid
  const [mermaidSvg, setMermaidSvg] = useState('')
  const [error, setError] = useState('')
  const [view, setView] = useState('splitVertical')
  const oldView = useRef('')
  const diagramTheme = useRef('default')
  const [showDiagramViewer, setShowDiagramViewer] = useState(false)

  const language = node.attrs.language
  const code = node.content.content[0]?.text || ''
  const wrap = node.attrs.wrap

  const runnable = (() => {
    const list = ['html', 'svg']
    return list.includes(language)
  })()

  const wrapIcon = wrap ? 'text_select_move_down' : 'format_text_wrap'

  const canPreview = language === 'mermaid'

  const codeView =
    language === 'mermaid' ? (isEditable ? view : 'preview') : ''

  function onSelectLanguage(value: string) {
    updateAttributes({ language: value })
  }

  function onPreview() {
    setShowDiagramViewer(true)
  }

  function onCopy() {
    const content = nodeRef.current.content
    const text = content.content.length ? content.content[0].text : ''
    copyToClipboard(text).then(() => {
      setCopyIcon('done')
      setTimeout(() => {
        setCopyIcon('content_copy')
      }, 2000)
    })
  }

  function onDownload(type = 'code') {
    switch (type) {
      case 'svg':
        downloadSvg()
        break
      default:
        downloadCode()
        break
    }
  }

  function downloadCode() {
    const name = language
    let ext = name
    const lang = Languages.find((e) => e.value === name)
    if (lang) {
      ext = lang.ext.at(0)
    }

    const fileName = `${name}-${Date.now()}.${ext}`
    const text = nodeRef.current.content.content[0].text
    commonDownload('code', fileName, text)
  }

  function downloadSvg() {
    if (!mermaidSvg) {
      return
    }
    const fileName = `mermaid-${Date.now()}.svg`
    const text = mermaidSvg
    commonDownload('svg', fileName, text)
  }

  function onRun() {
    const code = nodeRef.current.content.content[0].text
    setHtml(buildHtml(code))
    setPreview('run')
    setDialogOptions({
      show: true,
      fullscreen: false,
    })
  }

  function onDialogClose() {
    if (preview === 'mermaid') {
      setView(oldView.current)
    }
  }

  function buildHtml(code: string) {
    return `
    <style>
      body { margin: 0 !important; padding: 0; }
    </style>
    ${code}
  `
  }

  function onWrap() {
    updateAttributes({ wrap: !wrap })
  }

  function onRender() {
    switch (language) {
      case 'mermaid':
        renderMermaid()
        break
      default:
        break
    }
  }

  function onRerender() {
    mermaid.initialize({
      ...mermaidConfig,
      theme: darkMode ? 'dark' : (diagramTheme.current as 'default'),
    })
    onRender()
  }

  async function renderMermaid() {
    try {
      setError('')
      const id = `mermaid-${uuid()}`
      const { svg } = await mermaid.render(id, code)
      setMermaidSvg(svg)
    } catch (err: any) {
      console.error(err)
      setError(err.message)
    }
  }

  const prevCode = useRef(code)
  useEffect(() => {
    if (prevCode.current === code) return
    prevCode.current = code
    onRender()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code])

  const prevLanguage = useRef(language)
  useEffect(() => {
    if (prevLanguage.current === language) return
    prevLanguage.current = language
    onRender()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language])

  const prevDarkMode = useRef(darkMode)
  useEffect(() => {
    if (prevDarkMode.current === darkMode) return
    prevDarkMode.current = darkMode
    onRerender()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [darkMode])

  const prevCodeView = useRef(codeView)
  useEffect(() => {
    const oldValue = prevCodeView.current
    if (oldValue === codeView) return
    prevCodeView.current = codeView
    if (codeView === 'splitHorizontal') {
      oldView.current = oldValue
      setPreview('mermaid')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [codeView])

  useEffect(() => {
    const ext = props.editor.extensionManager.extensions.find(
      (e) => e.name === 'codeBlock'
    )
    diagramTheme.current = ext?.options?.diagramTheme || 'default'
    onRerender()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <ONodeView
      {...props}
      className={cx('o-code-block-view', `language-${language} ${codeView}`)}
    >
      <div className="code-block-toolbar">
        <div className="wrap">
          <div className="language readonly">{language}</div>
          <OLanguageDropdown
            language={language}
            className="editable"
            onSelect={onSelectLanguage}
          />
        </div>
        <div className="wrap">
          {codeView && (
            <>
              {codeView === 'splitHorizontal' ? (
                <OMenubarBtn
                  icon="close"
                  tooltip={tr('label.close')}
                  className="editable"
                  onClick={() => onDialogClose()}
                />
              ) : (
                <OCodeBlockViewDropdown
                  value={view}
                  onChange={setView}
                  className="editable"
                />
              )}
              <OMenubarBtn
                icon="zoom_in"
                tooltip={tr('image.zoom')}
                onClick={() => onPreview()}
              />
            </>
          )}
          <OMenubarBtn
            icon={wrapIcon}
            iconClass={{ 'rotate-270': wrap }}
            tooltip="Wrap"
            className="editable"
            onClick={() => onWrap()}
          />
          {canPreview ? (
            <OCodeBlockDownloadDropdown onDownload={onDownload} />
          ) : (
            <OMenubarBtn
              icon="download"
              tooltip={tr('label.download')}
              onClick={() => onDownload()}
            />
          )}
          {runnable && (
            <OMenubarBtn
              icon="play_circle"
              tooltip={tr('label.preview')}
              onClick={() => onRun()}
            />
          )}
          <OMenubarBtn
            icon={copyIcon}
            tooltip={tr('label.copy')}
            onClick={() => onCopy()}
          />
        </div>
      </div>
      <ODialog
        show={dialogOptions.show}
        onShowChange={(show) =>
          setDialogOptions((prev) => ({ ...prev, show }))
        }
        fullscreen={dialogOptions.fullscreen}
        title={tr('label.preview')}
        onClose={onDialogClose}
      >
        {preview === 'run' && (
          <iframe
            sandbox="allow-same-origin allow-scripts"
            srcDoc={html}
          ></iframe>
        )}
      </ODialog>

      <pre>
        <NodeViewContent<'code'> as="code" className={cx({ wrap })} />
      </pre>
      {canPreview && (
        <section className="preview">
          {error ? (
            <div className="error">{error}</div>
          ) : (
            <div
              className="mermaid-svg"
              dangerouslySetInnerHTML={{ __html: mermaidSvg }}
            />
          )}
        </section>
      )}
      <ODiagramViewer
        show={showDiagramViewer}
        onShowChange={setShowDiagramViewer}
        svg={mermaidSvg}
      />
    </ONodeView>
  )
}

View.displayName = 'CodeBlockView'

export default View

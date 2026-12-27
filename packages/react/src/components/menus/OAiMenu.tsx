import { useEffect, useRef, useState } from 'react'
import type { Editor } from '@tiptap/core'
import type { AiOptions, ChatMessage } from '@yiitap/core'
import { useAi, useI18n } from '../../hooks'
import { AskAiBlocks, Prompts } from '../../constants'
import { AiMessageChunks } from '../../constants/data'
import { htmlToJSON } from '../../utils/convert'

import { OBlockPopover } from '../common/OBlockPopover'
import { OBlockList } from '../common/OBlockList'
import { OCommonBtn } from '../common/OCommonBtn'
import { OScrollArea } from '../common/OScrollArea'
import { OToast } from '../common/OToast'
import { OIcon } from '../ui/OIcon'
import { OInput, type OInputHandle } from '../ui/OInput'
import './OAiMenu.scss'

export interface OAiMenuProps {
  editor: Editor
  menuClass?: string
  aiOptions?: AiOptions
  onConfirm?: () => void
}

export function OAiMenu({
  editor,
  aiOptions,
  onConfirm,
}: OAiMenuProps) {
  const onStreamingChatCompletion = aiOptions?.onStreamingChatCompletion
  const { md } = useAi()
  const { locale, tr } = useI18n()
  const inputRef = useRef<OInputHandle>(null)
  const [showPopover, setShowPopover] = useState(false)
  const [filterTerm, setFilterTerm] = useState('')
  const [output, setOutput] = useState('')
  const [view, setView] = useState('main')
  const promptRef = useRef('')
  const [generating, setGenerating] = useState(false)
  const isDebug = false
  const [selectItem, setSelectItem] = useState<Indexable>({})

  const systemMessage: ChatMessage = {
    role: 'system',
    content: Prompts.writing.replace('[LANG_CODE]', locale),
  }
  const messagesRef = useRef<ChatMessage[]>([
    {
      role: 'system',
      content: '',
    },
  ])

  const term = filterTerm.toLowerCase()
  const items = AskAiBlocks.filter(
    (item) =>
      item.value.toLowerCase().indexOf(term) >= 0 ||
      item.tips?.indexOf(term) >= 0
  )

  function getSelectedText() {
    const { from, to } = editor.state.selection
    return editor.state.doc.textBetween(from, to, '')
  }

  function onInputBlur() {
    setTimeout(() => {
      setShowPopover(true)
    }, 0)
  }

  function onClick(item: any, child?: any) {
    if (child) {
      setShowPopover(true)
    }
    let prompt = item.options.prompt.replaceAll('[CONTENT]', getSelectedText())
    switch (item.value) {
      case 'translate':
        prompt = prompt.replace('[LANGUAGE]', child.value)
        break
      case 'changeTone':
        prompt = prompt.replace('[TONE]', child.value)
        break
      default:
        break
    }
    promptRef.current = prompt
    setFilterTerm(tr(item.label))
    setSelectItem({
      ...item,
      child: child,
    })
    onGenerate()

    return true
  }

  function onCancel() {
    reset()
    inputRef.current?.focus()
  }

  function handleConfirm() {
    const json = JSON.parse(JSON.stringify(htmlToJSON(editor, output)))
    const node = editor.schema.nodeFromJSON(json)
    const { from } = editor.state.selection
    const totalSize = node.content.size

    editor
      .chain()
      .focus()
      .deleteSelection()
      .insertContent(json, { updateSelection: true })
      .setTextSelection({
        from: from,
        to: from + totalSize,
      })
      .run()

    reset()
    setShowPopover(false)
    setTimeout(() => {
      onConfirm?.()
    }, 0)
  }

  function onGenerate() {
    setView('output')
    setGenerating(true)

    if (isDebug) {
      onAiGenerateMock()
    } else {
      onAiGenerate()
    }
  }

  async function onAiGenerate() {
    let aiMessage = ''
    messagesRef.current.push({ role: 'user', content: promptRef.current })
    if (messagesRef.current[0].role === 'system') {
      messagesRef.current.shift()
      messagesRef.current.unshift(systemMessage)
    }

    if (!onStreamingChatCompletion) {
      OToast.error('AI Completion method not implemented.')
      setGenerating(false)
      return
    }

    try {
      const fullMessage = await onStreamingChatCompletion({
        messages: messagesRef.current,
        onChunk: (chunk) => {
          aiMessage += chunk
          messagesRef.current = [
            ...messagesRef.current.slice(0, -1),
            { role: 'assistant', content: aiMessage },
          ]
          setOutput(md.render(aiMessage))
        },
      })
      // messagesRef.current.push({ role: 'assistant', content: fullMessage })
    } catch (e) {
      // Remove last user message if failed
      messagesRef.current.pop()
      console.error(e)
      OToast.error(tr('ai.error'))
    } finally {
      setGenerating(false)
    }
  }

  async function onAiGenerateMock() {
    let aiMessage = ''

    for (const chunk of AiMessageChunks) {
      await new Promise((resolve) => setTimeout(resolve, 500))
      aiMessage += chunk
      setOutput(md.render(aiMessage))
    }
    setGenerating(false)
  }

  function reset() {
    setView('main')
    setOutput('')
    setFilterTerm('')
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      inputRef.current?.focus()
      setShowPopover(true)
    }, 300)
    return () => clearTimeout(timer)
  }, [])

  if (!editor) return null

  return (
    <section className="o-ai-menu tiptap-toolbar">
      <OBlockPopover
        show={showPopover}
        onShowChange={setShowPopover}
        offset={[-4, 10]}
        placement="bottom-start"
        tippyClass="ai-menu-popover"
        contentClass="dropdown"
        trigger={
          <section className="ai-io-panel">
            <OInput
              ref={inputRef}
              className="caption-input"
              value={filterTerm}
              onChange={setFilterTerm}
              type="text"
              placeholder={tr('ai.askAi')}
              autoFocus
              onFocus={onInputBlur}
              prefix={<OIcon name="auto_awesome" className="o-tips" />}
              suffix={
                <div className="o-flex o-item-center actions">
                  <OCommonBtn icon="keyboard_return" tooltip="Submit" />
                </div>
              }
            />
          </section>
        }
        popoverContent={
          <>
            {view === 'main' && (
              <section className="view-main">
                <OBlockList
                  items={items}
                  onSelect={onClick}
                  useKeyboard={showPopover}
                />
              </section>
            )}
            {view === 'output' && (
              <section className="view-output">
                <div className="action-container">
                  <div style={{ display: 'flex' }}>
                    <OIcon name="auto_awesome" className="o-tips" />
                    <div style={{ padding: '0 4px' }}>
                      {tr(selectItem.label)}

                      {selectItem.child?.label && (
                        <span>: {tr(selectItem.child.label)}</span>
                      )}
                    </div>
                  </div>
                  <div className="actions">
                    <OCommonBtn
                      icon="arrow_back"
                      iconClass="rotate-90"
                      tooltip={tr('label.confirm')}
                      loading={generating}
                      onClick={() => handleConfirm()}
                    />
                    {!generating && (
                      <OCommonBtn
                        icon="close"
                        tooltip={tr('label.cancel')}
                        onClick={() => onCancel()}
                      />
                    )}
                  </div>
                </div>
                {output && (
                  <OScrollArea>
                    <div
                      className="tiptap output"
                      dangerouslySetInnerHTML={{ __html: output }}
                    ></div>
                  </OScrollArea>
                )}
              </section>
            )}
          </>
        }
      />
    </section>
  )
}

OAiMenu.displayName = 'OAiMenu'

export default OAiMenu

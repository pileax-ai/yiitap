import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { NodeViewContent, NodeViewWrapper, type ReactNodeViewProps } from '@tiptap/react'
import type { ChatMessage } from '@yiitap/core'
import { OBlockList } from '../../components/common/OBlockList'
import { OBlockMenu } from '../../components/common/OBlockMenu'
import { OBlockPopover } from '../../components/common/OBlockPopover'
import { OCommonBtn } from '../../components/common/OCommonBtn'
import { OContextMenu } from '../../components/common/OContextMenu'
import { OIcon } from '../../components/ui/OIcon'
import { OInput, type OInputHandle } from '../../components/ui/OInput'
import { OBtn } from '../../components/ui/OBtn'
import { OBtnGroup } from '../../components/ui/OBtnGroup'
import { OToast } from '../../components/common/OToast'
import useAi from '../../hooks/useAi'
import useI18n from '../../hooks/useI18n'
import useNodeView from '../../hooks/useNodeView'
import useTiptap from '../../hooks/useTiptap'
import { AiBlocks } from '../../constants/block'
import { Prompts } from '../../constants/ai'
import { AiMessageChunks } from '../../constants/data'
import { htmlToJSON, toJSON } from '../../utils/convert'
import { cx } from '../../utils'
import './view.scss'

export function View(props: ReactNodeViewProps) {
  const { editor, node, getPos, updateAttributes, extension } = props
  const { md } = useAi()
  const { languageName, tr } = useI18n()
  const { isFocused, bind, unbind, checkFocus } = useNodeView()
  const { isEditable } = useTiptap()

  const { provider, onStreamingChatCompletion } = extension.options as any

  const nodeRef = useRef(node)
  nodeRef.current = node

  const inputRef = useRef<OInputHandle>(null)
  const updateInputRef = useRef<OInputHandle>(null)
  const [promptInput, setPromptInput] = useState('')
  const [showContextMenu, setShowContextMenu] = useState(false)
  const [mouseEvent, setMouseEvent] = useState<any>({})
  const [showPopover, setShowPopover] = useState(false)
  const [updatePopover, setUpdatePopover] = useState(false)
  const [updateView, setUpdateView] = useState('')
  const [generating, setGenerating] = useState(false)
  const [isDebug] = useState(false)

  const lastUpdateTime = useRef(0)
  const UPDATE_INTERVAL = 100

  const systemMessage: ChatMessage = {
    role: 'system',
    content: Prompts.writing.replace('[LANG_CODE]', languageName),
  }
  const messagesRef = useRef<ChatMessage[]>([systemMessage])

  const isEmpty = !node.textContent

  const items = AiBlocks

  const aiProvider = node.attrs.provider

  function init() {
    setPromptInput(node.attrs.prompt ?? '')
    if (isEmpty && !node.attrs.prompt) {
      setTimeout(() => {
        inputRef.current?.focus()
      }, 0)
    }
  }

  function onInputFocus() {
    setTimeout(() => {
      // Todo
      // setShowPopover(true)
    }, 0)
  }

  function onUpdate() {
    setUpdateView('edit')
    setTimeout(() => {
      updateInputRef.current?.focus()
    }, 0)
  }

  function onGenerate() {
    updateAttributes({ provider: provider.provider })
    updateAttributes({ prompt: promptInput })
    updateAttributes({ time: Date.now() })
    setGenerating(true)
    if (updateView) {
      setUpdateView('')
    }

    if (isDebug) {
      onAiGenerateMock()
    } else {
      onAiGenerate()
    }
  }

  async function onAiGenerate() {
    const pos = getPos()
    let aiMessage = ''
    messagesRef.current.push({ role: 'user', content: promptInput })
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
      await onStreamingChatCompletion({
        messages: messagesRef.current,
        options: {
          id: nodeRef.current.attrs.id,
          type: 'ai-block',
        },
        onChunk: (chunk: string) => {
          aiMessage += chunk
          messagesRef.current = [
            ...messagesRef.current.slice(0, -1),
            { role: 'assistant', content: aiMessage },
          ]

          // Update
          const now = Date.now()
          if (now - lastUpdateTime.current > UPDATE_INTERVAL) {
            updateEditor(pos, aiMessage)
            lastUpdateTime.current = now
          }
        },
      })

      // Make sure last update
      updateEditor(pos, aiMessage)
    } catch (e) {
      // Remove last use message if failed
      messagesRef.current.pop()
      console.error(e)
      OToast.error(tr('ai.error'))
    } finally {
      setGenerating(false)
    }
  }

  function updateEditor(pos: number, fullMarkdown: string) {
    const renderedHtml = md.render(fullMarkdown)
    const json = htmlToJSON(editor, renderedHtml)

    setContent(pos, json)
  }

  async function onAiGenerateMock() {
    const pos = getPos()
    let aiMessage = ''

    try {
      for (const chunk of AiMessageChunks) {
        await new Promise((resolve) => setTimeout(resolve, 500))
        aiMessage += chunk

        const json = toJSON(editor, md.render(aiMessage))
        setContent(pos, json)
      }
    } catch (e) {
      console.error(e)
    }
    setGenerating(false)
  }

  /**
   * Update the content of current node
   *
   * Fixed: Not work currently, use setAiBlockContent in the future
   * Tips: <node-view-content /> requires always visible, use v-show instead of v-if.
   */
  function setContent(pos: number, json: Record<string, any>) {
    const nodeJson = nodeRef.current.toJSON()
    nodeJson.content = json.content

    const commands = editor?.commands as any
    commands?.updateAiBlock(pos, nodeJson)
    editor.commands.setNodeSelection(pos)
    editor.view.focus()

    scrollIntoView(pos)
  }

  function scrollIntoView(pos: number) {
    const docNode = editor.state.doc.nodeAt(pos)
    const content = docNode?.content ?? nodeRef.current.content
    const lastContent = content.lastChild
    if (lastContent && lastContent.attrs['id']) {
      const dataId = lastContent.attrs['id']
      const element = document.querySelector(`[data-id="${dataId}"]`)
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
    }
  }

  function onAction(action: Indexable) {
    setShowContextMenu(false)
    switch (action.value) {
      case 'replace':
        break
    }
  }

  function onSelect(item: Indexable, child?: Indexable) {
    if (child) {
      setPromptInput(tr(child.label))
    } else {
      setPromptInput(tr(item.label))
    }
    setShowPopover(false)
  }

  function onContextMenu(e: MouseEvent) {
    setShowContextMenu(true)
    setMouseEvent(e)
  }

  useEffect(() => {
    init()
    bind(props)
    return () => unbind()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    checkFocus()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [node.content])

  useEffect(() => {
    if (isEmpty) {
      setUpdatePopover(false)
    }
  }, [isEmpty])

  useEffect(() => {
    if (isFocused && !isEmpty) {
      setTimeout(() => {
        setPromptInput(nodeRef.current.attrs.prompt ?? '')
        setUpdateView('')
        setUpdatePopover(true)
      }, 100)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFocused])

  return (
    <NodeViewWrapper
      className={cx('o-node-view', 'o-ai-block-view', {
        'is-empty': isEmpty,
        'has-focus': isFocused,
      })}
      data-id={node?.attrs?.id}
      onContextMenu={(e) => {
        e.preventDefault()
        onContextMenu(e)
      }}
    >
      {/* Empty */}
      {isEmpty && (
        <OBlockPopover
          show={showPopover}
          onShowChange={setShowPopover}
          placement="bottom-start"
          tippyClass="ai-block-popover"
          offset={[0, 14]}
          trigger={
            <div className="block-container">
              <div className="block-content">
                <OInput
                  ref={inputRef}
                  value={promptInput}
                  onChange={setPromptInput}
                  placeholder={tr('ai.tellAi')}
                  type="text"
                  clearable
                  onFocus={onInputFocus}
                  prefix={<OIcon name="auto_awesome" />}
                  suffix={
                    <OCommonBtn
                      icon="arrow_back"
                      iconClass="rotate-90"
                      tooltip={tr('label.generate')}
                      loading={generating}
                      onClick={() => onGenerate()}
                    />
                  }
                />
              </div>
            </div>
          }
          popoverContent={
            <section className="o-scroll">
              <section className="view-main">
                <OBlockList
                  items={items}
                  onSelect={onSelect}
                  useKeyboard={showPopover}
                />
              </section>
            </section>
          }
        />
      )}

      {/* Not Empty */}
      <div style={{ display: isEmpty ? 'none' : undefined }}>
        <OBlockPopover
          show={updatePopover}
          onShowChange={setUpdatePopover}
          placement="top-end"
          tippyClass="ai-block-update-popover"
          offset={[0, 18]}
          trigger={
            <div className="block-container">
              <div className="block-content">
                <NodeViewContent />
              </div>

              {isEditable && (
                <OContextMenu
                  show={showContextMenu}
                  onShowChange={setShowContextMenu}
                  event={mouseEvent}
                >
                  <OBlockMenu {...props} onAction={onAction} />
                </OContextMenu>
              )}
            </div>
          }
          popoverContent={
            <>
              {updateView === 'edit' ? (
                <section className="edit-prompt">
                  <OInput
                    ref={updateInputRef}
                    value={promptInput}
                    onChange={setPromptInput}
                    placeholder={tr('ai.tellAi')}
                    type="text"
                    clearable
                    prefix={<OIcon name="auto_awesome" />}
                    suffix={
                      <OCommonBtn
                        icon="arrow_back"
                        iconClass="rotate-90"
                        tooltip={tr('label.generate')}
                        loading={generating}
                        onClick={() => onGenerate()}
                      />
                    }
                  />
                </section>
              ) : (
                <section>
                  <OBtnGroup>
                    <div data-tippy-role="tooltip">
                      <OBtn icon="auto_awesome" onClick={() => onUpdate()}>
                        <span className="label">
                          {tr('label.generatedBy')}
                          {' '}
                          {aiProvider || 'AI'}
                        </span>
                      </OBtn>
                    </div>
                    <OCommonBtn
                      icon="autorenew"
                      tooltip={tr('label.update')}
                      loading={generating}
                      onClick={() => onGenerate()}
                    />
                  </OBtnGroup>
                </section>
              )}
            </>
          }
        />
      </div>
    </NodeViewWrapper>
  )
}

View.displayName = 'AiBlockView'

export default View

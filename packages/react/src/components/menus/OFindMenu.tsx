import { useCallback, useEffect, useRef, useState } from 'react'
import type { Editor } from '@tiptap/core'
import type { FindAndReplaceStorage } from '@tiptap/extension-find-and-replace'

import { OPopover, type OPopoverHandle } from '../ui/OPopover'
import { OInput, type OInputHandle } from '../ui/OInput'
import { OCommandBtn } from '../common/OCommandBtn'
import { useI18n, useEditorRefresh } from '../../hooks'
import { convertShortcut } from '@yiitap/shared'
import './OFindMenu.scss'

export interface OFindMenuProps {
  editor: Editor
  offset?: [number, number]
}

function createFindAndReplaceState(): FindAndReplaceStorage {
  return {
    searchTerm: '',
    replaceTerm: '',
    caseSensitive: false,
    useRegex: false,
    wholeWord: false,
    results: [],
    currentIndex: null,
  }
}

function isEditorActive(editor: Editor) {
  const dom = editor.view.dom
  return dom.isConnected && dom.offsetParent !== null
}

export function OFindMenu({ editor, offset = [0, 0] }: OFindMenuProps) {
  const { tr } = useI18n()
  useEditorRefresh(editor)

  const popoverRef = useRef<OPopoverHandle>(null)
  const searchInputRef = useRef<OInputHandle>(null)
  const replaceInputRef = useRef<OInputHandle>(null)

  const [replaceEnabled, setReplaceEnabled] = useState(false)
  const [caseSensitive, setCaseSensitive] = useState(false)
  const [wholeWord, setWholeWord] = useState(false)
  const [useRegex, setUseRegex] = useState(false)
  const [findAndReplace, setFindAndReplace] = useState<FindAndReplaceStorage>(
    createFindAndReplaceState()
  )

  const resultCount =
    findAndReplace.results.length === 0
      ? tr('label.noResults')
      : `${(findAndReplace.currentIndex ?? 0) + 1} / ${findAndReplace.results.length}`

  function updateFindAndReplace() {
    const storage = (editor.storage as any)?.findAndReplace
    if (storage) {
      setFindAndReplace({ ...storage })
    }
  }

  function toggleReplace() {
    const next = !replaceEnabled
    setReplaceEnabled(next)
    if (next) {
      setTimeout(() => {
        replaceInputRef.current?.focus()
      }, 0)
    } else {
      searchInputRef.current?.focus()
    }
  }

  function toggleCaseSensitive() {
    const next = !caseSensitive
    setCaseSensitive(next)
    editor.commands.setCaseSensitive(next)
  }

  function toggleWholeWord() {
    const next = !wholeWord
    setWholeWord(next)
    editor.commands.setWholeWord(next)
  }

  function toggleUseRegex() {
    const next = !useRegex
    setUseRegex(next)
    editor.commands.setUseRegex(next)
  }

  function setSearchTerm(term: string) {
    setFindAndReplace((prev) => ({ ...prev, searchTerm: term }))
    editor.commands.setSearchTerm(term)
  }

  function goToNextResult() {
    editor.commands.goToNextResult()
    scrollToCurrentResult()
  }

  function goToPreviousResult() {
    editor.commands.goToPreviousResult()
    scrollToCurrentResult()
  }

  function replace() {
    editor.commands.replace()
    scrollToCurrentResult()
  }

  function scrollToCurrentResult() {
    setTimeout(() => {
      const activeEl = editor.view.dom.querySelector(
        '.find-and-replace-result-current'
      )
      if (activeEl) {
        activeEl.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        })
      }
    }, 50)
  }

  function setReplaceTerm(term: string) {
    editor.commands.setReplaceTerm(term)
  }

  const showMenu = useCallback((value: boolean) => {
    popoverRef.current?.setShow(value)
    if (value) {
      searchInputRef.current?.focus()
    }
  }, [])

  function onShow(value: boolean) {
    if (value) {
      editor.view.dom.classList.add('is-searching')
    } else {
      editor.view.dom.classList.remove('is-searching')
    }
  }

  useEffect(() => {
    if (!editor) return

    const handleKeyDown = (e: KeyboardEvent) => {
      const isCmdOrCtrl = e.metaKey || e.ctrlKey

      if (isCmdOrCtrl && e.key.toLowerCase() === 'f') {
        e.preventDefault()
        e.stopPropagation()
        e.stopImmediatePropagation()
        showMenu(true)
      }

      if (e.key.toLowerCase() === 'escape' && isEditorActive(editor)) {
        e.stopImmediatePropagation()
        showMenu(false)
      }
    }

    editor.on('transaction', updateFindAndReplace)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      editor.off('transaction', updateFindAndReplace)
      document.removeEventListener('keydown', handleKeyDown)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor, showMenu])

  return (
    <section className="o-find-menu-wrapper">
      <OPopover
        ref={popoverRef}
        placement="left-start"
        triggerMode="manual"
        className="o-encrypted-block-toolbar"
        tippyClass="o-find-menu-popover"
        offset={offset}
        arrow={false}
        onShowChange={onShow}
        trigger={<div className="o-find-menu-trigger"></div>}
      >
        {editor && (
          <section className="o-find-menu">
            {/* Left */}
            <section className="left">
              <OCommandBtn
                icon="navigate_next"
                iconClass={{ 'rotate-90': replaceEnabled }}
                tooltip={tr('label.findAndReplace.toggleReplace')}
                disabled={!editor.isEditable}
                onClick={() => toggleReplace()}
              />
            </section>

            {/* Right */}
            <section className="right">
              <div className="search-item">
                <OInput
                  ref={searchInputRef}
                  placeholder={tr('label.search')}
                  value={findAndReplace.searchTerm}
                  onChange={setSearchTerm}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      if (e.shiftKey) {
                        goToPreviousResult()
                      } else if (!e.ctrlKey && !e.metaKey && !e.altKey) {
                        goToNextResult()
                      }
                    }
                  }}
                  data-testid="search-input"
                  tabIndex={1}
                  clearable
                  suffix={
                    <div className="rules">
                      <OCommandBtn
                        icon="match_case"
                        tooltip={tr('label.findAndReplace.matchCase')}
                        contentClass={{ active: caseSensitive }}
                        onClick={() => toggleCaseSensitive()}
                      />
                      <OCommandBtn
                        icon="match_word"
                        tooltip={tr('label.findAndReplace.wholeWord')}
                        contentClass={{ active: wholeWord }}
                        onClick={() => toggleWholeWord()}
                      />
                      <OCommandBtn
                        icon="regular_expression"
                        tooltip={tr('label.findAndReplace.useRegex')}
                        contentClass={{ active: useRegex }}
                        onClick={() => toggleUseRegex()}
                      />
                    </div>
                  }
                />
                <div className="result">{resultCount}</div>
                <OCommandBtn
                  icon="arrow_back"
                  iconClass="rotate-90"
                  tooltip={`${tr('label.findAndReplace.previous')} (${convertShortcut('shift+Enter', true)})`}
                  disabled={findAndReplace.results.length === 0}
                  onClick={() => goToPreviousResult()}
                />
                <OCommandBtn
                  icon="arrow_back"
                  iconClass="rotate-270"
                  tooltip={`${tr('label.findAndReplace.next')} (Enter)`}
                  disabled={findAndReplace.results.length === 0}
                  onClick={() => goToNextResult()}
                />
                <OCommandBtn
                  icon="close"
                  iconClass="rotate-270"
                  tooltip={`${tr('label.close')} (ESC)`}
                  onClick={() => showMenu(false)}
                />
              </div>
              {replaceEnabled && (
                <div className="replace-item">
                  <OInput
                    ref={replaceInputRef}
                    placeholder={tr('label.replace')}
                    aria-label="Replace"
                    value={findAndReplace.replaceTerm}
                    onChange={(term) => {
                      setFindAndReplace((prev) => ({
                        ...prev,
                        replaceTerm: term,
                      }))
                      setReplaceTerm(term)
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        if (e.metaKey) {
                          editor.commands.replaceAll()
                        } else if (!e.shiftKey && !e.ctrlKey && !e.altKey) {
                          replace()
                        }
                      }
                    }}
                    data-testid="replace-input"
                    tabIndex={2}
                    clearable
                  />
                  <OCommandBtn
                    icon="replace"
                    disabled={findAndReplace.results.length === 0}
                    tooltip={`${tr('label.replace')} (Enter)`}
                    onClick={() => replace()}
                  />
                  <OCommandBtn
                    icon="replace_all"
                    disabled={findAndReplace.results.length === 0}
                    tooltip={`${tr('label.replaceAll')} (${convertShortcut('meta+Enter', true)})`}
                    onClick={() => editor?.commands.replaceAll()}
                  />
                </div>
              )}
            </section>
          </section>
        )}
      </OPopover>
    </section>
  )
}

OFindMenu.displayName = 'OFindMenu'

export default OFindMenu

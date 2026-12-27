import { useEffect, useRef, useState } from 'react'
import katex from 'katex'
import { NodeViewWrapper, type ReactNodeViewProps } from '@tiptap/react'
import { OBlockPlaceholder } from '../../components/common/OBlockPlaceholder'
import { OBlockPopover } from '../../components/common/OBlockPopover'
import { OCommandBtn } from '../../components/common/OCommandBtn'
import { OIcon } from '../../components/ui/OIcon'
import { OTextarea, type OTextareaHandle } from '../../components/ui/OTextarea'
import useI18n from '../../hooks/useI18n'
import useTiptap from '../../hooks/useTiptap'
import useEditorRefresh from '../../hooks/useEditorRefresh'
import { cx } from '@yiitap/shared'
import './view.scss'

export function View(props: ReactNodeViewProps) {
  const { editor, node, updateAttributes } = props
  useEditorRefresh(editor)

  const { tr } = useI18n()
  const { isEditable } = useTiptap()
  const [showPopover, setShowPopover] = useState(false)
  const inputRef = useRef<OTextareaHandle>(null)

  const latex = node.attrs.latex
  const rendered = latex
    ? katex.renderToString(latex, { throwOnError: false })
    : ''

  function onSetLatex(value: string) {
    updateAttributes({ latex: value || '' })
  }

  function onShowPopover(value: boolean) {
    setShowPopover(value)

    if (value) {
      setTimeout(() => {
        inputRef.current?.focus()
      }, 100)
    }
  }

  function onHelp() {
    window.open('https://katex.org/docs/supported.html', 'target')
  }

  useEffect(() => {
    onShowPopover(!node.attrs.latex)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <NodeViewWrapper
      className={cx('o-node-view', 'o-block-math-view', {
        init: !latex,
      })}
      data-id={node?.attrs?.id}
      as="div"
      onClick={() => onShowPopover(true)}
    >
      <OBlockPopover
        show={showPopover}
        onShowChange={setShowPopover}
        contentClass="o-block-math-editor"
        placement={latex === 'init' ? 'bottom' : 'top'}
        readonly={!isEditable}
        showArrow
        trigger={
          !latex ? (
            <OBlockPlaceholder
              className="o-tips"
              icon="functions"
              placeholder="Add a TeX equation"
            />
          ) : (
            <div
              className="block-math-container"
              onClick={() => onShowPopover(true)}
            >
              <div
                className="katex-container"
                dangerouslySetInnerHTML={{ __html: rendered }}
              ></div>
            </div>
          )
        }
        popoverContent={
          <>
            <header className="header o-tips">
              <div style={{ display: 'flex' }}>
                <OIcon name="functions" />
                {tr('editor.blockMath')}
              </div>
              <div>
                <OCommandBtn
                  icon="help"
                  tooltip={tr('label.help')}
                  onClick={() => onHelp()}
                />
              </div>
            </header>
            <OTextarea
              ref={inputRef}
              value={latex}
              onChange={onSetLatex}
              placeholder="Input block math ..."
              clearable
            />
          </>
        }
      />
    </NodeViewWrapper>
  )
}

View.displayName = 'OBlockMathView'

export default View

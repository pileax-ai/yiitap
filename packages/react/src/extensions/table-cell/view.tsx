import { useState } from 'react'
import {
  NodeViewContent,
  NodeViewWrapper,
  type ReactNodeViewProps,
} from '@tiptap/react'
import { jsonToHTML, jsonToMarkdown } from '@yiitap/extension-shortcut'
import { OIcon } from '../../components/ui/OIcon'
import { OList } from '../../components/ui/OList'
import { OListItem } from '../../components/ui/OListItem'
import { OTableCellBubble } from '../../components/common/OTableCellBubble'
import { OTableCellHandler } from '../../components/common/OTableCellHandler'
import useI18n from '../../hooks/useI18n'
import useTable from '../../hooks/useTable'
import useEditorRefresh from '../../hooks/useEditorRefresh'
import './view.scss'

export function View(props: ReactNodeViewProps) {
  const { editor, node, getPos } = props
  useEditorRefresh(editor)

  const { tr } = useI18n()
  const {
    showColPopover,
    showRowPopover,
    setShowColPopover,
    setShowRowPopover,
    columnActions,
    rowActions,
    isEditable,
    cellInfo,
    runCommand,
  } = useTable({ editor, getPos })

  const [showColumnHandler] = useState(() => cellInfo.rowIndex === 0)
  const [showRowHandler] = useState(() => cellInfo.colIndex === 0)
  const [showCellBubble, setShowCellBubble] = useState(false)
  const [copyIcon, setCopyIcon] = useState('copy')

  const isCellFocused = (() => {
    const pos = getPos()
    if (typeof pos !== 'number') return false

    const cellStart = pos + 1
    const cellEnd = pos + node.nodeSize - 1
    const { from, to } = editor.state.selection

    return from >= cellStart && to <= cellEnd
  })()

  const cellBubbleMenus: Indexable[] = [
    { tooltip: tr('label.copy'), value: 'copy', icon: copyIcon },
  ]

  function onCellMouseEnter() {
    setShowCellBubble(true)
  }

  function onCellMouseLeave() {
    setShowCellBubble(false)
  }

  function onSelect(item: Indexable) {
    switch (item.value) {
      case 'copy':
        copyContent()
        break
    }
  }

  function copyContent() {
    try {
      const json = node.toJSON()
      const html = jsonToHTML(json.content, editor)
      const markdown = jsonToMarkdown(json.content, editor)
      const writeData: Indexable = {
        'text/html': new Blob([html], { type: 'text/html' }),
        'text/plain': new Blob([markdown], { type: 'text/plain' }),
      }
      const item = new ClipboardItem(writeData)
      navigator.clipboard.write([item]).then(() => {
        setCopyIcon('done')
        setTimeout(() => {
          setCopyIcon('copy')
        }, 1000)
      })
    } catch (err) {
      console.error('Clipboard write failed.', err)
    }
  }

  return (
    <NodeViewWrapper
      onMouseEnter={onCellMouseEnter}
      onMouseLeave={onCellMouseLeave}
    >
      {isEditable && (
        <>
          {showColumnHandler && (
            <OTableCellHandler
              show={showColPopover}
              onShowChange={setShowColPopover}
              offset={[0, 8]}
              tooltip={tr('table.addColumn')}
              placement="bottom"
              column
              onAdd={() => runCommand('tableAddColumn')}
            >
              <OList hoverable clickable>
                {columnActions.map((item, index) => (
                  <OListItem
                    key={index}
                    onClick={() => runCommand(item.value)}
                    prefix={
                      <OIcon name={item.icon} className={(item as any).class} />
                    }
                  >
                    {item.label}
                  </OListItem>
                ))}
              </OList>
            </OTableCellHandler>
          )}

          {showRowHandler && (
            <OTableCellHandler
              show={showRowPopover}
              onShowChange={setShowRowPopover}
              offset={[0, 10]}
              tooltip={tr('table.addRow')}
              placement="right-start"
              tooltipOffset={[0, 2]}
              tooltipPlacement="left"
              row
              onAdd={() => runCommand('tableAddRow')}
            >
              <OList hoverable clickable>
                {rowActions.map((item, index) => (
                  <OListItem
                    key={index}
                    onClick={() => runCommand(item.value)}
                    prefix={
                      <OIcon name={item.icon} className={(item as any).class} />
                    }
                  >
                    {item.label}
                  </OListItem>
                ))}
              </OList>
            </OTableCellHandler>
          )}

          {showCellBubble && !isCellFocused && (
            <OTableCellBubble
              menus={cellBubbleMenus}
              placement="right"
              onSelect={onSelect}
            />
          )}
        </>
      )}

      <NodeViewContent />
    </NodeViewWrapper>
  )
}

View.displayName = 'TableCellView'

export default View

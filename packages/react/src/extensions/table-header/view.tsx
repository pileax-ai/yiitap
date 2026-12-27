import { useState } from 'react'
import {
  NodeViewContent,
  NodeViewWrapper,
  type ReactNodeViewProps,
} from '@tiptap/react'
import { OIcon } from '../../components/ui/OIcon'
import { OList } from '../../components/ui/OList'
import { OListItem } from '../../components/ui/OListItem'
import { OTableCellHandler } from '../../components/common/OTableCellHandler'
import useI18n from '../../hooks/useI18n'
import useTable from '../../hooks/useTable'
import './view.scss'

export function View(props: ReactNodeViewProps) {
  const { editor, node, getPos } = props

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

  return (
    <NodeViewWrapper>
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
                {rowActions
                  .filter((r) => r.value !== 'tableAddRowBefore')
                  .map((item, index) => (
                    <OListItem
                      key={index}
                      onClick={() => runCommand(item.value)}
                      prefix={
                        <OIcon
                          name={item.icon}
                          className={(item as any).class}
                        />
                      }
                    >
                      {item.label}
                    </OListItem>
                  ))}
              </OList>
            </OTableCellHandler>
          )}
        </>
      )}
      <NodeViewContent />
    </NodeViewWrapper>
  )
}

View.displayName = 'TableHeaderView'

export default View

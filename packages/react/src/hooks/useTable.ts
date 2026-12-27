import { useCallback, useMemo, useState } from 'react'
import type { Editor } from '@tiptap/core'
import { TableMap } from '@tiptap/pm/tables'
import type { Node as ProseMirrorNode } from '@tiptap/pm/model'
import useI18n from './useI18n'
import useTiptap from './useTiptap'

export interface UseTableOptions {
  editor?: Editor | null
  getPos?: () => number | undefined | null
}

export default function useTable(options: UseTableOptions = {}) {
  const { editor, getPos } = options
  const { tr } = useI18n()
  const { isEditable, run } = useTiptap()

  const [showColPopover, setShowColPopover] = useState(false)
  const [showRowPopover, setShowRowPopover] = useState(false)

  const columnActions = useMemo(() => {
    return [
      {
        label: tr('table.selectColumn'),
        value: 'selectColumn',
        icon: 'select_all',
      },
      {
        label: tr('table.insertLeft'),
        value: 'tableAddColumnBefore',
        icon: 'arrow_back',
      },
      {
        label: tr('table.insertRight'),
        value: 'tableAddColumnAfter',
        icon: 'arrow_back',
        class: 'rotate-180',
      },
      {
        label: tr('editor.delete'),
        value: 'tableDeleteColumn',
        icon: 'delete',
      },
    ]
  }, [tr])

  const rowActions = useMemo(() => {
    return [
      { label: tr('table.selectRow'), value: 'selectRow', icon: 'select_all' },
      {
        label: tr('table.insertAbove'),
        value: 'tableAddRowBefore',
        icon: 'arrow_back',
        class: 'rotate-90',
      },
      {
        label: tr('table.insertBelow'),
        value: 'tableAddRowAfter',
        icon: 'arrow_back',
        class: 'rotate-270',
      },
      { label: tr('editor.delete'), value: 'tableDeleteRow', icon: 'delete' },
    ]
  }, [tr])

  const computeCellInfo = () => {
    if (!editor || !getPos) return { rowIndex: -1, colIndex: -1 }

    const pos = getPos()
    if (typeof pos !== 'number') return { rowIndex: -1, colIndex: -1 }

    const { state } = editor
    const $pos = state.doc.resolve(pos)

    let tableNode: ProseMirrorNode | null = null
    let tableStart = -1
    for (let d = $pos.depth; d > 0; d--) {
      if ($pos.node(d).type.name === 'table') {
        tableNode = $pos.node(d)
        tableStart = $pos.before(d)
        break
      }
    }

    if (!tableNode) return { rowIndex: -1, colIndex: -1 }

    const map = TableMap.get(tableNode)
    const relativePos = pos - tableStart - 1
    const cellRect = map.findCell(relativePos)

    return {
      rowIndex: cellRect.top,
      colIndex: cellRect.left,
    }
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const cellInfo = useMemo(computeCellInfo, [editor, getPos])

  function selectColumn() {
    setShowColPopover(false)
    runCommand('tableSelectColumn', {
      pos: getPos?.(),
    })
  }

  function selectRow() {
    setShowRowPopover(false)
    runCommand('tableSelectRow', {
      pos: getPos?.(),
    })
  }

  const runCommand = useCallback(
    (command: string, options: Indexable = {}) => {
      switch (command) {
        case 'selectColumn':
          selectColumn()
          return
        case 'selectRow':
          selectRow()
          return
        case 'tableAddRowAfter':
        case 'tableAddRowBefore':
        case 'tableDeleteRow':
          setShowRowPopover(false)
          break
        case 'tableAddColumnAfter':
        case 'tableAddColumnBefore':
        case 'tableDeleteColumn':
          setShowColPopover(false)
          break
      }

      setTimeout(() => {
        if (editor) run(editor, command, options)
      }, 0)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [editor, getPos, run]
  )

  return {
    showColPopover,
    showRowPopover,
    setShowColPopover,
    setShowRowPopover,
    columnActions,
    rowActions,
    isEditable,
    cellInfo,
    selectColumn,
    selectRow,
    runCommand,
  }
}

import { useState } from 'react'
import { cx } from '@yiitap/shared'
import './OTableGrid.scss'

export interface OTableGridProps {
  className?: string
  onSelect?: (options: any) => void
}

export function OTableGrid({ className, onSelect }: OTableGridProps) {
  const [rows, setRows] = useState(6)
  const [columns, setColumns] = useState(6)
  const [selectedRows, setSelectedRows] = useState(2)
  const [selectedColumns, setSelectedColumns] = useState(2)

  function select(row: number, col: number) {
    setSelectedRows(row)
    setSelectedColumns(col)

    if (rows === row && rows < 10) {
      setRows(rows + 1)
    }
    if (columns === col && columns < 10) {
      setColumns(columns + 1)
    }
  }

  function onSelected() {
    onSelect?.({
      rows: selectedRows,
      cols: selectedColumns,
      withHeaderRow: true,
    })
  }

  const rowList = Array.from({ length: rows }, (_, i) => i + 1)
  const colList = Array.from({ length: columns }, (_, j) => j + 1)

  return (
    <section className={cx('o-table-grid', className)}>
      {rowList.map((row, i) => (
        <div className="rows" key={`row-${i}`}>
          {colList.map((col, j) => (
            <div key={`col-${j}`}>
              <div
                className={cx('cell', {
                  selected: row <= selectedRows && col <= selectedColumns,
                })}
                onMouseOver={() => select(row, col)}
                onClick={() => onSelected()}
              ></div>
            </div>
          ))}
        </div>
      ))}

      <footer>
        {selectedRows} x {selectedColumns}
      </footer>
    </section>
  )
}

OTableGrid.displayName = 'OTableGrid'

export default OTableGrid

import { useEffect, useRef, useState } from 'react'
import { cx } from '@yiitap/shared'
import './OEditableLabel.scss'

export interface OEditableLabelProps {
  value?: string
  editable?: boolean
  className?: string
  onChange?: (value: string) => void
}

export function OEditableLabel({
  value = '',
  editable = false,
  className,
  onChange,
}: OEditableLabelProps) {
  const labelRef = useRef<HTMLDivElement | null>(null)
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    if (editing) {
      labelRef.current?.focus()
    }
  }, [editing])

  const startEdit = () => {
    if (!editable) return
    setEditing(true)
  }

  const stopEdit = () => {
    setEditing(false)
    const text = labelRef.current?.innerText.trim() || ''
    if (text !== value) onChange?.(text)
  }

  return (
    <div
      ref={labelRef}
      className={cx('o-editable-label', className)}
      contentEditable={editing}
      suppressContentEditableWarning
      onClick={startEdit}
      onBlur={stopEdit}
    >
      {value}
    </div>
  )
}

OEditableLabel.displayName = 'OEditableLabel'

export default OEditableLabel

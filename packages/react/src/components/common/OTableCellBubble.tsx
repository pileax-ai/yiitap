import type { ReactNode } from 'react'
import { OCommandBtn } from './OCommandBtn'
import { cx } from '@yiitap/shared'
import './OTableCellBubble.scss'

export interface OTableCellBubbleProps {
  menus?: Indexable[]
  placement?: string
  contentClass?: string | Record<string, any>
  className?: string
  children?: ReactNode
  onSelect?: (item: Indexable) => void
}

export function OTableCellBubble({
  menus = [],
  placement = 'top',
  contentClass = '',
  className,
  children,
  onSelect,
}: OTableCellBubbleProps) {
  return (
    <div className={cx('o-table-cell-bubble', className)}>
      <div className="menus o-shadow-1">
        {menus.map((item, index) => (
          <OCommandBtn
            key={index}
            {...(item as any)}
            onClick={() => onSelect?.(item)}
          />
        ))}
        {children}
      </div>
    </div>
  )
}

OTableCellBubble.displayName = 'OTableCellBubble'

export default OTableCellBubble

import { useRef, type CSSProperties, type ReactNode } from 'react'
import useI18n from '../../hooks/useI18n'
import useTiptap from '../../hooks/useTiptap'
import { cx } from '@yiitap/shared'
import { OPopover, type OPopoverHandle } from '../ui/OPopover'
import { OBlockMenu } from './OBlockMenu'
import { OCommandBtn } from './OCommandBtn'
import './OBlockToolbar.scss'

export interface OBlockToolbarProps {
  editor?: any
  node?: any
  getPos?: (...args: any[]) => any
  updateAttributes?: (attrs: Record<string, any>) => void
  deleteNode?: () => void
  decorations?: any
  selected?: boolean
  extension?: any
  view?: any
  innerDecorations?: any
  HTMLAttributes?: any
  [key: string]: any
  type?: string
  trigger?: string
  children?: ReactNode
  onAction?: (item: Indexable) => void
  className?: string
  style?: CSSProperties
}

export function OBlockToolbar(props: OBlockToolbarProps) {
  const {
    type = 'link',
    trigger = 'click',
    children,
    onAction: onActionProp,
    className,
    style,
    ...rest
  } = props

  const { tr } = useI18n()
  const { isEditable } = useTiptap()
  const popoverRef = useRef<OPopoverHandle>(null)

  const blockMenuProps = { ...rest, type, trigger }

  function onAction(item: Indexable) {
    onActionProp?.(item)
    popoverRef.current?.setShow(false)
  }

  return (
    <div
      className={cx('o-block-toolbar editable-only', className)}
      style={style}
    >
      <section className="button-group">
        {children}
        <OPopover
          ref={popoverRef}
          placement="bottom-end"
          triggerMode={trigger}
          arrow={false}
          onShowChange={(show) => onActionProp?.({ value: 'show', show })}
          trigger={
            isEditable ? (
              <OCommandBtn icon="more_horiz" tooltip={tr('label.more')} />
            ) : null
          }
        >
          <OBlockMenu {...blockMenuProps} onAction={onAction} />
        </OPopover>
      </section>
    </div>
  )
}

OBlockToolbar.displayName = 'OBlockToolbar'

export default OBlockToolbar

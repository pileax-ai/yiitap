import { useRef } from 'react'
import type { Editor } from '@tiptap/core'
import { cx } from '../../utils'
import { MoreBubble } from '../../constants/menu'
import { getComponent } from '../menu'
import { ODivider } from '../ui/ODivider'
import { OIcon } from '../ui/OIcon'
import { OPopover, type OPopoverHandle } from '../ui/OPopover'
import './OMoreBubble.scss'

export interface OMoreBubbleProps {
  editor: Editor
  className?: string
}

export function OMoreBubble({ editor, className }: OMoreBubbleProps) {
  const popoverRef = useRef<OPopoverHandle>(null)

  return (
    <OPopover
      ref={popoverRef}
      offset={[4, 10]}
      className={cx('o-simple-command-btn', className)}
      contentClass="o-more-bubble-popover"
      placement="top-end"
      triggerMode="mouseenter"
      trigger={
        <div className="o-command-btn">
          <OIcon name="more_horiz" />
        </div>
      }
    >
      <section className="o-more-bubble">
        {MoreBubble.map((item: any, index: number) => {
          if (item === 'separator') {
            return <ODivider key={index} vertical />
          }
          if (typeof item === 'string') {
            const Component = getComponent(item)
            return <Component key={index} name={item} editor={editor} />
          }
          return null
        })}
      </section>
    </OPopover>
  )
}

OMoreBubble.displayName = 'OMoreBubble'

export default OMoreBubble

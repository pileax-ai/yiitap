import { useRef } from 'react'
import type { Editor } from '@tiptap/core'
import { emojiGroups } from '@yiitap/util-emoji'
import { cx } from '@yiitap/shared'
import useI18n from '../../hooks/useI18n'
import useTiptap from '../../hooks/useTiptap'
import { OCommandBtn } from '../common/OCommandBtn'
import { OEmojiSelect } from '../common/OEmojiSelect'
import { OPopover, type OPopoverHandle } from '../ui/OPopover'
import './OEmojiBtn.scss'

export interface OEmojiBtnProps {
  editor?: any
  className?: string
}

export function OEmojiBtn({ editor, className }: OEmojiBtnProps) {
  const { tr } = useI18n()
  const { run } = useTiptap()
  const popoverRef = useRef<OPopoverHandle>(null)

  function onSelect(options: Indexable) {
    popoverRef.current?.setShow(false)
    run(editor as Editor, 'content', { content: options.emoji })
  }

  return (
    <OPopover
      ref={popoverRef}
      className={cx('o-simple-command-btn', className)}
      tippyClass="o-emoji-popover"
      placement="bottom"
      triggerMode="click"
      arrow
      trigger={
        <OCommandBtn
          icon="emoji_emotions"
          contentClass="o-emoji-btn"
          tooltip={tr('editor.emoji')}
        />
      }
    >
      <OEmojiSelect items={emojiGroups} onSelect={onSelect} enableSearch />
    </OPopover>
  )
}

OEmojiBtn.displayName = 'OEmojiBtn'

export default OEmojiBtn

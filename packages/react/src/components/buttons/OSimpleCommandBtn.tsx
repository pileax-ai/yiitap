import type { Editor } from '@tiptap/core'
import { cx } from '@yiitap/shared'
import useI18n from '../../hooks/useI18n'
import useTiptap from '../../hooks/useTiptap'
import useEditorRefresh from '../../hooks/useEditorRefresh'
import { OMenubarBtn } from '../common/OMenubarBtn'
import './OSimpleCommandBtn.scss'

export interface OSimpleCommandBtnProps {
  name?: string
  editor?: any
  className?: string
}

export function OSimpleCommandBtn({
  name = '',
  editor,
  className,
}: OSimpleCommandBtnProps) {
  const { run } = useTiptap()
  const { tr } = useI18n()
  useEditorRefresh(editor)

  const commands: Indexable = {
    aiBlock: { icon: 'auto_awesome', tooltip: tr('editor.aiBlock') },
    audio: { icon: 'graphic_eq', tooltip: tr('label.audio') },
    blockMath: { icon: 'functions', tooltip: tr('editor.blockMath') },
    blockquote: { icon: 'format_quote_open', tooltip: tr('editor.blockquote') },
    bold: { icon: 'format_bold', tooltip: tr('editor.bold') },
    callout: { icon: 'card_text', tooltip: tr('editor.callout') },
    clearFormat: { icon: 'format_clear', tooltip: tr('editor.removeFormat') },
    code: { icon: 'code', tooltip: tr('editor.code') },
    codeBlock: { icon: 'code_braces', tooltip: tr('editor.codeBlock') },
    diagram: { icon: 'mermaid', tooltip: tr('diagram.name') },
    horizontalRule: { icon: 'horizontal_rule', tooltip: tr('editor.hr') },
    italic: { icon: 'format_italic', tooltip: tr('editor.italic') },
    image: { icon: 'image', tooltip: tr('editor.photo') },
    inlineMath: { icon: 'function', tooltip: tr('editor.inlineMath') },
    inlineMathDelete: { icon: 'close', tooltip: tr('editor.delete') },
    linkUnset: { icon: 'link_off', tooltip: tr('link.off') },
    modelViewer: { icon: '3d_rotation', tooltip: tr('label.modelViewer') },
    multiColumn: { icon: 'view_column', tooltip: tr('editor.multiColumn') },
    strike: {
      icon: 'format_strikethrough',
      tooltip: tr('editor.strikethrough'),
    },
    underline: { icon: 'format_underlined', tooltip: tr('editor.underline') },
    video: { icon: 'videocam', tooltip: tr('editor.video') },
  }
  const command: Indexable = commands[name] || {
    icon: '',
    isActive: false,
    command: () => {},
  }

  function onClick() {
    run(editor as Editor, name)
  }

  return (
    <OMenubarBtn
      className={cx('o-simple-command-btn', className)}
      icon={command.icon}
      tooltip={command.tooltip}
      contentClass={{
        'is-active': editor?.isActive(name),
        'rotate-90': command.rotate,
      }}
      onClick={onClick}
    />
  )
}

OSimpleCommandBtn.displayName = 'OSimpleCommandBtn'

export default OSimpleCommandBtn

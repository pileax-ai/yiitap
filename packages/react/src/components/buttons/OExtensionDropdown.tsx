import { Fragment, useRef } from 'react'
import type { Editor } from '@tiptap/core'
import { cx } from '@yiitap/shared'
import useI18n from '../../hooks/useI18n'
import useTiptap from '../../hooks/useTiptap'
import useEditorRefresh from '../../hooks/useEditorRefresh'
import { OCommandBtn } from '../common/OCommandBtn'
import { ODivider } from '../ui/ODivider'
import { OIcon } from '../ui/OIcon'
import { OList } from '../ui/OList'
import { OListItem } from '../ui/OListItem'
import { OPopover, type OPopoverHandle } from '../ui/OPopover'
import './OExtensionDropdown.scss'

export interface OExtensionDropdownProps {
  editor?: Editor
  className?: string
}

export function OExtensionDropdown({
  editor,
  className,
}: OExtensionDropdownProps) {
  const { tr } = useI18n()
  const { run } = useTiptap()
  useEditorRefresh(editor)
  const popoverRef = useRef<OPopoverHandle>(null)

  const options: Indexable[] = [
    {
      label: tr('editor.multiColumn'),
      value: 'multiColumn',
      icon: 'view_column',
    },
    {
      label: tr('diagram.name'),
      value: 'diagram',
      icon: 'mermaid',
      separator: true,
    },
    {
      label: tr('label.image'),
      value: 'image',
      icon: 'image',
      group: tr('label.media'),
      separator: true,
    },
    {
      label: tr('label.video'),
      value: 'video',
      icon: 'videocam',
    },
    {
      label: tr('label.audio'),
      value: 'audio',
      icon: 'graphic_eq',
    },
    {
      label: tr('label.model3d'),
      value: 'modelViewer',
      icon: '3d_rotation',
    },
    {
      label: tr('label.embed'),
      value: 'embed',
      icon: 'embed',
    },
    {
      label: tr('editor.inlineMath'),
      value: 'inlineMath',
      icon: 'function',
      separator: true,
    },
    {
      label: tr('editor.blockMath'),
      value: 'blockMath',
      icon: 'functions',
    },
    {
      label: tr('editor.encryptedBlock'),
      value: 'encryptedBlock',
      icon: 'lock',
      separator: true,
    },
  ]

  function onSelect(value: string) {
    popoverRef.current?.setShow(false)
    run(editor as Editor, value)
  }

  return (
    <OPopover
      ref={popoverRef}
      className={cx('o-simple-command-btn', className)}
      contentClass="dropdown"
      triggerMode="click"
      trigger={
        <OCommandBtn
          icon="extension"
          contentClass="o-extension-dropdown dropdown"
          tooltip={tr('label.more')}
        >
          <OIcon name="arrow_drop_down" className="arrow" />
        </OCommandBtn>
      }
    >
      <OList hoverable clickable>
        {options.map((item, index) => (
          <Fragment key={index}>
            {item.separator && <ODivider />}
            <OListItem
              className={cx({
                'is-active': editor?.isActive(item.value),
              })}
              onClick={() => onSelect(item.value)}
              prefix={<OIcon name={item.icon} />}
              suffix={
                editor?.isActive(item.value) ? (
                  <OIcon name="done" small />
                ) : null
              }
            >
              {item.label}
            </OListItem>
          </Fragment>
        ))}
      </OList>
    </OPopover>
  )
}

OExtensionDropdown.displayName = 'OExtensionDropdown'

export default OExtensionDropdown

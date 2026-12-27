import { useRef } from 'react'
import { cx } from '@yiitap/shared'
import useI18n from '../../hooks/useI18n'
import { OCommandBtn } from '../common/OCommandBtn'
import { OIcon } from '../ui/OIcon'
import { OList } from '../ui/OList'
import { OListItem } from '../ui/OListItem'
import { OPopover, type OPopoverHandle } from '../ui/OPopover'
import './OCodeBlockDownloadDropdown.scss'

export interface OCodeBlockDownloadDropdownProps {
  value?: string
  className?: string
  onDownload?: (value: string) => void
}

export function OCodeBlockDownloadDropdown({
  value = 'splitVertical',
  className,
  onDownload,
}: OCodeBlockDownloadDropdownProps) {
  const { tr } = useI18n()
  const popoverRef = useRef<OPopoverHandle>(null)

  const options: Indexable[] = [
    {
      label: tr('editor.code'),
      value: 'code',
      icon: 'code',
    },
    {
      label: 'SVG',
      value: 'svg',
      icon: 'mermaid',
    },
  ]

  function isActive(item: Indexable) {
    return value === item.value
  }

  function onSelect(item: Indexable) {
    popoverRef.current?.setShow(false)
    onDownload?.(item.value)
  }

  return (
    <OPopover
      ref={popoverRef}
      className={cx('o-simple-command-btn', className)}
      contentClass="dropdown"
      placement="bottom-end"
      triggerMode="click"
      trigger={
        <OCommandBtn
          contentClass="o-code-block-download-dropdown dropdown"
          icon="download"
          tooltip={tr('label.download')}
        >
          <OIcon name="arrow_drop_down" className="arrow" />
        </OCommandBtn>
      }
    >
      <OList hoverable clickable>
        {options.map((item, index) => {
          const active = isActive(item)
          return (
            <OListItem
              key={index}
              className={cx({ 'is-active': active })}
              onClick={() => onSelect(item)}
              prefix={<OIcon name={item.icon} />}
              suffix={active ? <OIcon name="done" small /> : null}
            >
              {item.label}
            </OListItem>
          )
        })}
      </OList>
    </OPopover>
  )
}

OCodeBlockDownloadDropdown.displayName = 'OCodeBlockDownloadDropdown'

export default OCodeBlockDownloadDropdown

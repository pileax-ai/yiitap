import { Fragment, useRef } from 'react'
import { cx } from '@yiitap/shared'
import useI18n from '../../hooks/useI18n'
import { OCommandBtn } from '../common/OCommandBtn'
import { ODivider } from '../ui/ODivider'
import { OIcon } from '../ui/OIcon'
import { OList } from '../ui/OList'
import { OListItem } from '../ui/OListItem'
import { OPopover, type OPopoverHandle } from '../ui/OPopover'
import './OCodeBlockViewDropdown.scss'

export interface OCodeBlockViewDropdownProps {
  value?: string
  className?: string
  onChange?: (value: string) => void
}

export function OCodeBlockViewDropdown({
  value = 'splitVertical',
  className,
  onChange,
}: OCodeBlockViewDropdownProps) {
  const { tr } = useI18n()
  const popoverRef = useRef<OPopoverHandle>(null)

  const options: Indexable[] = [
    {
      label: tr('editor.code'),
      value: 'code',
      icon: 'code',
    },
    {
      label: tr('label.preview'),
      value: 'preview',
      icon: 'mermaid',
    },
    {
      label: tr('label.splitHorizontal'),
      value: 'splitHorizontal',
      icon: 'splitscreen_right',
    },
    {
      label: tr('label.splitVertical'),
      value: 'splitVertical',
      icon: 'splitscreen_bottom',
    },
    {
      label: tr('label.help'),
      value: 'help',
      icon: 'help',
      suffixIcon: 'open_in_new',
      separator: true,
    },
  ]

  const currentItem = options.find((e) => e.value === value)

  function isActive(item: Indexable) {
    return value === item.value
  }

  function onSelect(item: Indexable) {
    popoverRef.current?.setShow(false)

    switch (item.value) {
      case 'help':
        window.open('https://mermaid.js.org/intro/', 'target')
        break
      default:
        onChange?.(item.value)
    }
  }

  return (
    <OPopover
      ref={popoverRef}
      className={cx('o-simple-command-btn', className)}
      contentClass="dropdown"
      triggerMode="click"
      trigger={
        <OCommandBtn
          contentClass="o-code-block-view-dropdown dropdown"
          icon={currentItem?.icon}
          tooltip={tr('label.view')}
        >
          <OIcon name="arrow_drop_down" className="arrow" />
        </OCommandBtn>
      }
    >
      <OList hoverable clickable>
        {options.map((item, index) => {
          const active = isActive(item)
          return (
            <Fragment key={index}>
              {item.separator && <ODivider />}
              <OListItem
                className={cx({ 'is-active': active })}
                onClick={() => onSelect(item)}
                prefix={<OIcon name={item.icon} />}
                suffix={
                  item.suffixIcon ? (
                    <OIcon name={item.suffixIcon} small />
                  ) : active ? (
                    <OIcon name="done" small />
                  ) : null
                }
              >
                {item.label}
              </OListItem>
            </Fragment>
          )
        })}
      </OList>
    </OPopover>
  )
}

OCodeBlockViewDropdown.displayName = 'OCodeBlockViewDropdown'

export default OCodeBlockViewDropdown

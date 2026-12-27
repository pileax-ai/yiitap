import type { HTMLAttributes } from 'react'
import useI18n from '../../hooks/useI18n'
import { cx } from '@yiitap/shared'
import { OIcon } from '../ui/OIcon'
import { OListItem } from '../ui/OListItem'
import './OBlockListItem.scss'

export interface OBlockListItemProps extends Omit<
  HTMLAttributes<HTMLLIElement>,
  'onSelect'
> {
  item: BlockOption
  clickable?: boolean
  onSelect?: (item?: any) => void
}

export function OBlockListItem({
  item,
  clickable = false,
  onSelect,
  className,
  ...rest
}: OBlockListItemProps) {
  const { tr } = useI18n()

  return (
    <OListItem
      className={cx('o-block-list-item', className)}
      prefix={<OIcon name={item.icon} color={item.color} />}
      suffix={
        <>
          {item.tips ? <span className="o-tips">{item.tips}</span> : null}
          {item.children?.length ? (
            <OIcon name="navigate_next" className="o-tips" />
          ) : null}
        </>
      }
      {...rest}
    >
      {tr(item.label)}
    </OListItem>
  )
}

OBlockListItem.displayName = 'OBlockListItem'

export default OBlockListItem

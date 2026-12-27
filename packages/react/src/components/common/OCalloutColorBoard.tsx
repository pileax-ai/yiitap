import type { CSSProperties } from 'react'
import useI18n from '../../hooks/useI18n'
import { cx } from '@yiitap/shared'
import { OMenubarBtn } from './OMenubarBtn'
import './OCalloutColorBoard.scss'

const foreColors: Indexable[] = [
  { label: 'Grey', value: '#e9e9e9' },
  { label: 'Brown', value: '#ffd591' },
  { label: 'Orange', value: '#ffbb96' },
  { label: 'Yellow', value: '#fff08f' },
  { label: 'Green', value: '#b7eb8f' },
  { label: 'Blue', value: '#91d5ff' },
  { label: 'Purple', value: '#d3adf7' },
  { label: 'Pink', value: '#ffadd2' },
  { label: 'Red', value: '#ffa39e' },
]

const backColors: Indexable[] = [
  { label: 'Grey', value: '#F5F5F5' },
  { label: 'Brown', value: '#F4EEEE' },
  { label: 'Orange', value: '#FAEBDD' },
  { label: 'Yellow', value: '#FBF3DB' },
  { label: 'Green', value: '#EDF3EC' },
  { label: 'Blue', value: '#E7F3F8' },
  { label: 'Purple', value: '#F6F3F9' },
  { label: 'Pink', value: '#FAF1F5' },
  { label: 'Red', value: '#FDEBEC' },
]

export interface OCalloutColorBoardProps {
  foreColor?: string
  backColor?: string
  activeColor?: string
  defaultLabel?: string
  onSelect?: (value: Indexable) => void
  className?: string
  style?: CSSProperties
  [key: string]: any
}

export function OCalloutColorBoard({
  foreColor = '',
  backColor = '',
  activeColor = '',
  defaultLabel = '',
  onSelect: onSelectProp,
  className,
  style,
  ...rest
}: OCalloutColorBoardProps) {
  const { tr } = useI18n()

  function onSelect(name: string, color: Indexable) {
    onSelectProp?.({
      name: name,
      value: color.value,
    })
  }

  return (
    <section
      className={cx('o-callout-color-board', className)}
      style={style}
      {...rest}
    >
      <section className="fore-colors">
        <div className="label o-tips">{tr('editor.borderColor')}</div>
        <div className="color-row">
          <OMenubarBtn
            icon="slash_forward"
            tooltip={tr('editor.noColor')}
            contentClass="border"
            onClick={() => onSelect('foreColor', { value: '' })}
          />
          {foreColor ? (
            <OMenubarBtn
              tooltip={tr('label.lastUsed')}
              contentStyle={{ borderColor: foreColor }}
              onClick={() => onSelect('foreColor', { value: foreColor })}
            />
          ) : null}
        </div>
        <div className="color-row">
          {foreColors.map((col, j) => (
            <OMenubarBtn
              key={`col-${j}`}
              tooltip={col.label}
              contentStyle={{ borderColor: col.value }}
              onClick={() => onSelect('foreColor', col)}
            />
          ))}
        </div>
      </section>
      <section className="back-colors">
        <div className="label o-tips">{tr('editor.backgroundColor')}</div>
        <div className="color-row">
          <OMenubarBtn
            icon="slash_forward"
            tooltip={tr('editor.noColor')}
            contentClass="border"
            onClick={() => onSelect('backColor', { value: '' })}
          />
          {backColor ? (
            <OMenubarBtn
              contentStyle={{ backgroundColor: backColor }}
              tooltip={tr('label.lastUsed')}
              contentClass="border"
              onClick={() => onSelect('backColor', { value: backColor })}
            />
          ) : null}
        </div>
        <div className="color-row">
          {backColors.map((col, j) => (
            <OMenubarBtn
              key={`col-${j}`}
              tooltip={col.label}
              contentStyle={{ backgroundColor: col.value }}
              onClick={() => onSelect('backColor', col)}
            />
          ))}
        </div>
      </section>
    </section>
  )
}

OCalloutColorBoard.displayName = 'OCalloutColorBoard'

export default OCalloutColorBoard

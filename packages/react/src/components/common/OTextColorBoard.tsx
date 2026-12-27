import type { CSSProperties } from 'react'
import useI18n from '../../hooks/useI18n'
import { cx } from '@yiitap/shared'
import { OBtn } from '../ui/OBtn'
import { OPopover } from '../ui/OPopover'
import { OTooltip } from '../ui/OTooltip'
import { OColorBoard } from './OColorBoard'
import { OMenubarBtn } from './OMenubarBtn'
import './OTextColorBoard.scss'

const foreColors: Indexable[] = [
  { label: 'Grey', value: '#787774' },
  { label: 'Brown', value: '#9F6B53' },
  { label: 'Orange', value: '#D9730D' },
  { label: 'Yellow', value: '#CB912F' },
  { label: 'Green', value: '#448361' },
  { label: 'Blue', value: '#337EA9' },
  { label: 'Purple', value: '#9065B0' },
  { label: 'Pink', value: '#C14C8A' },
  { label: 'Red', value: '#D44C47' },
]

const backColors: Indexable[] = [
  { label: 'Grey', value: '#F1F1EF' },
  { label: 'Brown', value: '#F4EEEE' },
  { label: 'Orange', value: '#FAEBDD' },
  { label: 'Yellow', value: '#FBF3DB' },
  { label: 'Green', value: '#EDF3EC' },
  { label: 'Blue', value: '#E7F3F8' },
  { label: 'Purple', value: '#F6F3F9' },
  { label: 'Pink', value: '#FAF1F5' },
  { label: 'Red', value: '#FDEBEC' },
]

export interface OTextColorBoardProps {
  foreColor?: string
  backColor?: string
  activeColor?: string
  onSelect?: (value: Indexable) => void
  className?: string
  style?: CSSProperties
  [key: string]: any
}

export function OTextColorBoard({
  foreColor = '',
  backColor = '',
  activeColor = '',
  onSelect: onSelectProp,
  className,
  style,
  ...rest
}: OTextColorBoardProps) {
  const { tr } = useI18n()

  function onSelect(command: string, color: Indexable) {
    onSelectProp?.({
      name: command,
      value: color.value,
    })
  }

  return (
    <section
      className={cx('o-simple-color-board', className)}
      style={style}
      {...rest}
    >
      <section className="fore-colors">
        <header>
          <div className="label o-tips">{tr('editor.textColor')}</div>
          <OPopover
            className="o-simple-command-btn"
            placement="right-start"
            triggerMode="mouseenter"
            offset={[-9, 14]}
            arrow={false}
            trigger={
              <OTooltip
                trigger={<OBtn icon="more_horiz" className="o-command-btn" />}
              >
                {tr('label.more')}
              </OTooltip>
            }
          >
            <OColorBoard
              defaultColor=""
              defaultDisabled
              onSelect={(value) => onSelect('color', { value })}
            />
          </OPopover>
        </header>
        <div className="color-row">
          <OMenubarBtn
            icon="format_text"
            tooltip={tr('editor.defaultColor')}
            contentClass="border"
            onClick={() => onSelect('color', { value: '' })}
          />
          {foreColor ? (
            <OMenubarBtn
              icon="format_text"
              color={foreColor}
              tooltip={tr('label.lastUsed')}
              contentClass="border"
              onClick={() => onSelect('color', { value: foreColor })}
            />
          ) : null}
        </div>
        <div className="color-row">
          {foreColors.map((col, j) => (
            <OMenubarBtn
              key={`col-${j}`}
              icon="format_text"
              color={col.value}
              tooltip={col.label}
              onClick={() => onSelect('color', col)}
            />
          ))}
        </div>
      </section>
      <section className="back-colors">
        <header>
          <div className="label o-tips">{tr('editor.backgroundColor')}</div>
          <OPopover
            className="o-simple-command-btn"
            placement="right-start"
            triggerMode="mouseenter"
            offset={[-9, 14]}
            arrow={false}
            trigger={
              <OTooltip
                trigger={<OBtn icon="more_horiz" className="o-command-btn" />}
              >
                {tr('label.more')}
              </OTooltip>
            }
          >
            <OColorBoard
              defaultColor=""
              defaultDisabled
              onSelect={(value) => onSelect('backgroundColor', { value })}
            />
          </OPopover>
        </header>
        <div className="color-row">
          <OMenubarBtn
            icon="slash_forward"
            tooltip={tr('editor.noColor')}
            contentClass="border"
            onClick={() => onSelect('backgroundColor', { value: '' })}
          />
          {backColor ? (
            <OMenubarBtn
              icon="format_text"
              tooltip={tr('label.lastUsed')}
              contentClass="border"
              contentStyle={{ backgroundColor: backColor }}
              onClick={() => onSelect('backgroundColor', { value: backColor })}
            />
          ) : null}
        </div>
        <div className="color-row">
          {backColors.map((col, j) => (
            <OMenubarBtn
              key={`col-${j}`}
              icon="format_text"
              tooltip={col.label}
              contentStyle={{ backgroundColor: col.value }}
              onClick={() => onSelect('backgroundColor', col)}
            />
          ))}
        </div>
      </section>
    </section>
  )
}

OTextColorBoard.displayName = 'OTextColorBoard'

export default OTextColorBoard

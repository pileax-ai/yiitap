import { useState } from 'react'
import Link from './Link'
import Upload from './Upload'
import useI18n from '../../../hooks/useI18n'
import { cx } from '../../../utils'
import './index.scss'

export interface OMediaFormProps {
  val?: string
  tab?: string
  type?: string
  className?: string
  onUpload?: (file: File, type: string) => Promise<string>
  onInput?: (url: string, file?: File) => void
}

export function OMediaForm({
  val = '',
  tab = 'upload',
  type = '',
  className,
  onUpload,
  onInput: onInputProp,
}: OMediaFormProps) {
  const [currentTab, setCurrentTab] = useState(tab)
  const { tr } = useI18n()

  const tabs = [
    { label: tr('label.upload'), value: 'upload' },
    { label: tr('label.link'), value: 'link' },
  ]

  function onInput(url: string, file?: File) {
    onInputProp?.(url, file)
  }

  return (
    <section className={cx('o-media-form', className)}>
      <header className="tab-container">
        <div className="tabs">
          {tabs.map((item, index) => (
            <div
              key={index}
              className={cx('tab', { active: item.value === currentTab })}
              onClick={() => setCurrentTab(item.value)}
            >
              {item.label}
            </div>
          ))}
        </div>
        <div>
          <div className="type">{tr(`label.${type}`)}</div>
        </div>
      </header>

      <section className="tab-panels">
        {currentTab === 'upload' && (
          <div className="tab-panel">
            <Upload
              val={val}
              type={type}
              onUpload={onUpload}
              onInput={onInput}
            />
          </div>
        )}
        {currentTab === 'link' && (
          <div className="tab-panel">
            <Link
              val={val}
              type={type}
              onInput={(url) => onInput(url)}
            />
          </div>
        )}
      </section>
    </section>
  )
}

OMediaForm.displayName = 'OMediaForm'

export default OMediaForm

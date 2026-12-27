import { useState, type MouseEvent } from 'react'
import { copyToClipboard } from '@yiitap/core'
import useI18n from '../../hooks/useI18n'
import { OCommonBtn } from './OCommonBtn'
import './OCopyBtn.scss'

export interface OCopyBtnProps {
  text?: string
  onClick?: (event: MouseEvent) => void
}

export function OCopyBtn({ text = '' }: OCopyBtnProps) {
  const { tr } = useI18n()
  const [copyIcon, setCopyIcon] = useState('content_copy')

  function onClick(event: MouseEvent) {
    copyToClipboard(text).then(() => {
      setCopyIcon('done')
      setTimeout(() => {
        setCopyIcon('content_copy')
      }, 2000)
    })
  }

  return (
    <OCommonBtn
      icon={copyIcon}
      tooltip={tr('label.copy')}
      onClick={onClick}
    />
  )
}

OCopyBtn.displayName = 'OCopyBtn'

export default OCopyBtn

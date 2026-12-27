import { useEffect, useState } from 'react'
import useI18n from '../../hooks/useI18n'
import useEditorRefresh from '../../hooks/useEditorRefresh'
import { OIcon } from '../ui/OIcon'
import { OPopover } from '../ui/OPopover'
import { OCalloutColorBoard } from './OCalloutColorBoard'
import { OCommandBtn } from './OCommandBtn'
import './OCalloutColorDropdown.scss'

export interface OCalloutColorDropdownProps {
  editor?: any
  onSelect?: (command: any, value?: any) => void
  className?: string
}

export function OCalloutColorDropdown({
  editor,
  onSelect: onSelectProp,
  className,
}: OCalloutColorDropdownProps) {
  const { tr } = useI18n()
  const [foreColor, setForeColor] = useState('')
  const [backColor, setBackColor] = useState('')

  useEditorRefresh(editor)

  function onSelect(command: any, value?: any) {
    if (command === 'foreColor') {
      setForeColor(value)
      localStorage.setItem('yiitap.text-color.fore', value)
    } else if (command === 'backColor') {
      setBackColor(value)
      localStorage.setItem('yiitap.text-color.back', value)
    }

    onSelectProp?.(command, value)
  }

  useEffect(() => {
    setForeColor(localStorage.getItem('yiitap.text-color.fore') || '')
    setBackColor(localStorage.getItem('yiitap.text-color.back') || '')
  }, [])

  return (
    <OPopover
      className={className}
      placement="bottom-center"
      triggerMode="hover"
      arrow
      trigger={
        <OCommandBtn icon="palette" tooltip={tr('editor.textColor')}>
          <OIcon name="arrow_drop_down" className="arrow" />
        </OCommandBtn>
      }
    >
      <OCalloutColorBoard
        foreColor={foreColor}
        backColor={backColor}
        defaultLabel={tr('editor.defaultColor')}
        activeColor={editor?.getAttributes('textStyle').color}
        onSelect={onSelect}
      />
    </OPopover>
  )
}

OCalloutColorDropdown.displayName = 'OCalloutColorDropdown'

export default OCalloutColorDropdown

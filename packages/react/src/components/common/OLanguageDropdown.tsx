import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import { Languages } from '../../constants/language'
import { cx } from '../../utils'
import { OBtn } from '../ui/OBtn'
import { OIcon } from '../ui/OIcon'
import { OInput, type OInputHandle } from '../ui/OInput'
import { OList } from '../ui/OList'
import { OListItem } from '../ui/OListItem'
import { OPopover, type OPopoverHandle } from '../ui/OPopover'
import { OScrollArea } from './OScrollArea'
import './OLanguageDropdown.scss'

export interface OLanguageDropdownProps {
  language?: string
  onSelect?: (value: any) => void
  className?: string
  style?: CSSProperties
}

export function OLanguageDropdown({
  language = 'shell',
  onSelect: onSelectProp,
  className,
}: OLanguageDropdownProps) {
  const popoverRef = useRef<OPopoverHandle>(null)
  const inputRef = useRef<OInputHandle>(null)
  const [term, setTerm] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const selectedIndexRef = useRef(0)
  const [selectedLanguage, setSelectedLanguage] = useState('')

  const filterOptions = term
    ? Languages.filter(
        (e) => e.value.toLowerCase().indexOf(term.toLowerCase()) >= 0
      )
    : Languages

  const selectedOption = (() => {
    let lang = Languages.find((e) => e.value === selectedLanguage)
    if (!lang) {
      lang = Languages.find((e) => e.ext.includes(selectedLanguage))
    }
    return lang
  })()

  const onKeyupRef = useRef<(e: KeyboardEvent) => void>(() => {})
  const keyupListener = useCallback((e: KeyboardEvent) => {
    onKeyupRef.current(e)
  }, [])

  function updateSelectedIndex(index: number) {
    selectedIndexRef.current = index
    setSelectedIndex(index)
  }

  function onShow(show: boolean) {
    if (show) {
      setTimeout(() => {
        inputRef.current?.focus()
        updateSelectedIndex(0)
        window.addEventListener('keyup', keyupListener)
      }, 0)
    }
  }

  function onHide() {
    window.removeEventListener('keyup', keyupListener)
    popoverRef.current?.setShow(false)
  }

  function onSelect(item: Indexable) {
    onHide()

    setSelectedLanguage(item.value)
    onSelectProp?.(item.value)
  }

  function onSelected() {
    onSelect(filterOptions[selectedIndexRef.current])
  }

  onKeyupRef.current = (e: KeyboardEvent) => {
    if (filterOptions.length > 0) {
      let index = selectedIndexRef.current
      switch (e.code) {
        case 'ArrowDown':
          index = selectedIndexRef.current + 1
          break
        case 'ArrowUp':
          index = selectedIndexRef.current - 1
          break
        case 'Enter':
          onSelected()
          break
        default:
      }
      if (index >= filterOptions.length) {
        index = 0
      }
      if (index < 0) {
        index = filterOptions.length - 1
      }
      updateSelectedIndex(index)
    } else {
      updateSelectedIndex(0)
    }
  }

  useEffect(() => {
    setSelectedLanguage(language)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    return () => {
      window.removeEventListener('keyup', keyupListener)
    }
  }, [keyupListener])

  return (
    <OPopover
      ref={popoverRef}
      className={className}
      placement="bottom-start"
      triggerMode="click"
      tippyClass="o-language-popover"
      contentClass="dropdown"
      onShowChange={onShow}
      trigger={
        <OBtn className="o-dropdown-btn">
          <span className="selected-language">
            {selectedOption?.label}
          </span>
          <OIcon name="arrow_drop_down" className="arrow" />
        </OBtn>
      }
    >
      <header className="header">
        <OInput
          ref={inputRef}
          value={term}
          onChange={setTerm}
          type="text"
          placeholder="Search"
          clearable
          prefix={<OIcon name="search" className="o-tips" />}
        />
      </header>
      <OScrollArea>
        <OList hoverable clickable>
          {filterOptions.map((item, index) => (
            <OListItem
              key={index}
              onClick={() => onSelect(item)}
              className={cx({
                'is-active': item.value === selectedLanguage,
                'is-select': index === selectedIndex,
              })}
              prefix={<OIcon name={item.icon} />}
            >
              {item.label}
            </OListItem>
          ))}
        </OList>
      </OScrollArea>
    </OPopover>
  )
}

OLanguageDropdown.displayName = 'OLanguageDropdown'

export default OLanguageDropdown

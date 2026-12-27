import type { ComponentType } from 'react'
import OSimpleCommandBtn from './buttons/OSimpleCommandBtn'
import OAiBtn from './buttons/OAiBtn'
import OAlignDropdown from './buttons/OAlignDropdown'
import OAlignGroup from './buttons/OAlignGroup'
import OBackgroundColorDropdown from './buttons/OBackgroundColorDropdown'
import OHighlightDropdown from './buttons/OHighlightDropdown'
import ODetailsBtn from './buttons/ODetailsBtn'
import OEmojiBtn from './buttons/OEmojiBtn'
import OExtensionDropdown from './buttons/OExtensionDropdown'
import OFontFamilyDropdown from './buttons/OFontFamilyDropdown'
import OColorDropdown from './buttons/OColorDropdown'
import OHeadingDropdown from './buttons/OHeadingDropdown'
import OInlineMathEditBtn from './buttons/OInlineMathEditBtn'
import OListDropdown from './buttons/OListDropdown'
import OListGroup from './buttons/OListGroup'
import OLinkBtn from './buttons/OLinkBtn'
import OLinkEditBtn from './buttons/OLinkEditBtn'
import OLinkOpenBtn from './buttons/OLinkOpenBtn'
import OMoreBubble from './buttons/OMoreBubble'
import OStyleDropdown from './buttons/OStyleDropdown'
import OTableBtn from './buttons/OTableBtn'
import OTableGroup from './buttons/OTableGroup'
import OTextColorDropdown from './buttons/OTextColorDropdown'
import OTextFormatDropdown from './buttons/OTextFormatDropdown'
import OToggleListBtn from './buttons/OToggleListBtn'

/**
 * Command component except for simple commands
 */
const CommandComponents: Record<string, ComponentType<any>> = {
  ai: OAiBtn,
  'align-dropdown': OAlignDropdown,
  'align-group': OAlignGroup,
  'background-color': OBackgroundColorDropdown,
  color: OColorDropdown,
  details: ODetailsBtn,
  'extension-dropdown': OExtensionDropdown,
  'font-family': OFontFamilyDropdown,
  heading: OHeadingDropdown,
  highlight: OHighlightDropdown,
  // 'inline-math': OInlineMathBtn,
  'inline-math-edit': OInlineMathEditBtn,
  // 'line-height': 'o-line-height-dropdown',
  'list-dropdown': OListDropdown,
  'list-group': OListGroup,
  link: OLinkBtn,
  'link-edit': OLinkEditBtn,
  'link-open': OLinkOpenBtn,
  // 'image-settings': 'o-image-settings-btn',
  emoji: OEmojiBtn,
  more: OMoreBubble,
  // 'node': 'o-node-btn',
  // 'node-dropdown': 'o-node-dropdown',
  'style-dropdown': OStyleDropdown,
  table: OTableBtn,
  'table-group': OTableGroup,
  'text-color-dropdown': OTextColorDropdown,
  'text-format-dropdown': OTextFormatDropdown,
  'toggle-list': OToggleListBtn,
}

export const getComponent = (name: string): ComponentType<any> => {
  return CommandComponents[name] || OSimpleCommandBtn
}

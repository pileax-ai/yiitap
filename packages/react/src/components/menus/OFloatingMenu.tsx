/**
 * @see https://tiptap.dev/docs/editor/extensions/functionality/floatingmenu
 */
import { useMemo, useState, type ComponentType } from 'react'
import { getMarkRange } from '@tiptap/core'
import { FloatingMenu } from '@tiptap/react/menus'
import {
  InlinePlaceholderKey,
  type InlinePlaceholderMeta,
} from '@yiitap/extension-placeholder'
import { getComponent } from '../menu'
import { DefaultFloating } from '../../constants/menu'
import { ODivider } from '../ui/ODivider'
import { OMenubarBtn } from '../common/OMenubarBtn'
import useEditorRefresh from '../../hooks/useEditorRefresh'
import { cx } from '../../utils'
import './OFloatingMenu.scss'

export interface OFloatingMenuProps {
  editor: any
  menu?: any[]
  tableToolbar?: any[]
  menuClass?: string
  className?: string
}

export function OFloatingMenu({
  editor,
  menu = [],
  menuClass = '',
  className,
}: OFloatingMenuProps) {
  const [backToMain, setBackToMain] = useState(false)

  useEditorRefresh(editor)

  const options = useMemo(
    () => ({
      placement: 'right' as 'left' | 'right',
      offset: 168,
    }),
    []
  )

  if (!editor) return null

  function onBackToMain() {
    setBackToMain(true)
  }

  function isLinkSelection(selection: any) {
    const { schema } = editor
    const linkType = schema.marks.link
    if (!linkType) return false
    if (!selection) return false

    const { $from } = selection
    const range = getMarkRange($from, linkType)
    if (!range) return false
    return true
  }

  const isLinkSelected = isLinkSelection(editor.state.tr.selection)

  const showBack = !backToMain && isLinkSelected

  const dynamicMenu: any[] = menu.length > 0 ? menu : DefaultFloating

  const pluginState = InlinePlaceholderKey.getState(editor.state) as
    | { active: InlinePlaceholderMeta | null }
    | undefined
  const isInlinePlaceholderActive = !!pluginState?.active

  if (!editor || isInlinePlaceholderActive) return null

  return (
    <section className={className}>
      <FloatingMenu editor={editor} options={options}>
        <section className={cx('tiptap-toolbar', menuClass)}>
          {showBack && (
            <OMenubarBtn icon="arrow_back" onClick={onBackToMain} />
          )}

          {dynamicMenu.map((item: any, index: number) => {
            if (item === 'separator') {
              return <ODivider key={index} vertical />
            }
            if (typeof item === 'string') {
              const Comp = getComponent(item) as ComponentType<any>
              return <Comp key={index} name={item} editor={editor} />
            }
            const Comp = item as ComponentType<any>
            return <Comp key={index} editor={editor} />
          })}
        </section>
      </FloatingMenu>
    </section>
  )
}

OFloatingMenu.displayName = 'OFloatingMenu'

export default OFloatingMenu

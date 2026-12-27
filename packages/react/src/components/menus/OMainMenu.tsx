import type { ComponentType, ReactNode } from 'react'
import type { Editor } from '@tiptap/core'
import { getComponent } from '../menu'
import { DefaultMenu, TableMenu } from '../../constants/menu'
import { ODivider } from '../ui/ODivider'
import useEditorRefresh from '../../hooks/useEditorRefresh'
import { cx } from '../../utils'
import './OMainMenu.scss'

export interface OMainMenuProps {
  editor?: Editor | null
  menu?: any[]
  /** Vue slot `left` */
  left?: ReactNode
  /** Vue slot `right` */
  right?: ReactNode
  className?: string
}

export function OMainMenu({
  editor,
  menu = [],
  left,
  right,
  className,
}: OMainMenuProps) {
  useEditorRefresh(editor)

  if (!editor) return null

  let dynamicMenu: any[] = menu
  if (editor?.isActive('table')) {
    dynamicMenu = TableMenu
  }
  if (dynamicMenu.length === 0) {
    dynamicMenu = DefaultMenu
  }

  return (
    <section className={cx('o-main-menu', className)}>
      {/* Left */}
      <section className="left">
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

        {/* Left slot */}
        {left}
      </section>

      {/* Toolbar: right */}
      <section className="right">{right}</section>
    </section>
  )
}

OMainMenu.displayName = 'OMainMenu'

export default OMainMenu

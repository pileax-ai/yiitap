import { useEffect, useRef, useState } from 'react'
import type { Node as ProseMirrorNode } from '@tiptap/pm/model'
import type { DecorationWithType, Editor } from '@tiptap/core'
import { SideMenu, type SideMenuHandle } from './side-menu'
import {
  SideMenuPluginKey,
  getTopNodeFromCoords,
} from '../../extensions/side-menu'
import { AddNode } from '../common/o-side-menu/AddNode'
import { DragNode } from '../common/o-side-menu/DragNode'
import { cx } from '../../utils'
import './OSideMenu.scss'

export interface OSideMenuProps {
  editor: Editor
  menuClass?: string
  add?: string
  addMenuOptions?: Record<string, boolean> | null
  title?: boolean
  collapsible?: boolean
}

export function OSideMenu({
  editor,
  menuClass = '',
  add = 'menu',
  addMenuOptions = null,
  title = false,
  collapsible = false,
}: OSideMenuProps) {
  const menuRef = useRef<SideMenuHandle>(null)
  const [node, setNode] = useState<ProseMirrorNode | null>(null)
  const [pos, setPos] = useState(0)

  useEffect(() => {
    if (!editor) return

    const onEditorTransaction = ({ editor: ed }: any) => {
      let coords = { left: 0, top: 0 }
      const state = SideMenuPluginKey.getState(ed.view.state)
      if (state) {
        coords = state.coords
        const n = getTopNodeFromCoords(coords, ed)
        if (n.node) {
          const isTitleAtStart = title && n.pos === 0

          if (isTitleAtStart) {
            setNode(null)
          } else if (!title || n.pos > 0) {
            setNode(n.node as ProseMirrorNode)
            setPos(n.pos)
          }
        }
      }
    }

    editor.on('transaction', onEditorTransaction)
    return () => {
      editor.off('transaction', onEditorTransaction)
    }
  }, [editor, title])

  const tippyOptions = {
    arrow: false,
    duration: 100,
    placement: 'left' as const,
  }

  function deleteNode() {
    const from = pos
    const to = from + (node?.nodeSize ?? 0)
    editor?.commands.deleteRange({ from, to })
  }

  function updateAttributes(attributes: {}) {
    editor?.commands.command(({ tr }) => {
      tr.setNodeMarkup(pos, undefined, {
        ...node?.attrs,
        ...attributes,
      })

      return true
    })
  }

  const nodeProps = {
    editor,
    node,
    decorations: [] as DecorationWithType[],
    selected: false,
    extension: {},
    getPos: () => pos,
    pos,
    updateAttributes,
    deleteNode,
    view: {},
    innerDecorations: [],
    HTMLAttributes: {},
    add,
  } as any

  function onDragStart(event: DragEvent) {
    menuRef.current?.dragstart(event)
  }

  function onDragEnd(event: DragEvent) {
    menuRef.current?.dragend(event)
  }

  if (!editor) return null

  return (
    <section className="o-side-menu">
      <SideMenu
        ref={menuRef}
        className={cx('side-menu', menuClass)}
        editor={editor}
        tippyOptions={tippyOptions}
      >
        <section className={cx('container', { collapsible })}>
          {node && (
            <AddNode {...nodeProps} addMenuOptions={addMenuOptions} />
          )}
          {node && (
            <DragNode
              {...nodeProps}
              onDragstart={onDragStart}
              onDragend={onDragEnd}
            />
          )}
        </section>
      </SideMenu>
    </section>
  )
}

OSideMenu.displayName = 'OSideMenu'

export default OSideMenu

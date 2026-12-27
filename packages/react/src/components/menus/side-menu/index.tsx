import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type ReactNode,
} from 'react'
import { SideMenuPlugin } from '../../../extensions/side-menu'
import type { SideMenuPluginProps } from '../../../extensions/side-menu'

export interface SideMenuHandle {
  dragstart: (e: DragEvent) => void
  dragend: (e: DragEvent) => void
}

export interface SideMenuProps {
  pluginKey?: SideMenuPluginProps['pluginKey']
  editor: SideMenuPluginProps['editor']
  updateDelay?: number
  tippyOptions?: SideMenuPluginProps['tippyOptions']
  className?: string
  children?: ReactNode
}

/**
 * React counterpart of the Vue `SideMenu` component (`menus/side-menu/index.ts`).
 * Registers the SideMenuPlugin on `editor` and exposes `dragstart` / `dragend`
 * through a ref.
 */
export const SideMenu = forwardRef<SideMenuHandle, SideMenuProps>(
  function SideMenu(
    {
      pluginKey = 'sideMenu',
      editor,
      updateDelay,
      tippyOptions = {},
      className,
      children,
    },
    ref
  ) {
    const rootRef = useRef<HTMLDivElement | null>(null)
    const pluginRef = useRef<SideMenuPlugin | null>(null)

    const dragstart = (e: DragEvent) => {
      pluginRef.current?.dragstart(e)
    }
    const dragend = (e: DragEvent) => {
      pluginRef.current?.dragend(e)
    }

    useImperativeHandle(ref, () => ({ dragstart, dragend }), [])

    useEffect(() => {
      const element = rootRef.current
      if (!editor || !element) return

      const plugin = new SideMenuPlugin({
        updateDelay,
        editor,
        element,
        pluginKey,
        tippyOptions,
      })
      pluginRef.current = plugin
      editor.registerPlugin(plugin.plugin)

      return () => {
        editor.unregisterPlugin(pluginKey)
        pluginRef.current = null
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [editor])

    return (
      <div ref={rootRef} className={className}>
        {children}
      </div>
    )
  }
)

SideMenu.displayName = 'SideMenu'

export default SideMenu

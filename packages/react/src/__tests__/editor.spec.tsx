// @vitest-environment jsdom
import { describe, it, expect, afterEach, beforeAll, vi } from 'vitest'
import { act, createRef } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import {
  YiiEditor,
  YiiCodeEditor,
  OStarterKit,
  type YiiEditorHandle,
  type YiiCodeEditorHandle,
} from '../index'

beforeAll(() => {
  ;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
  // jsdom does not implement ResizeObserver, used by floating-ui / OScrollArea
  if (!(globalThis as any).ResizeObserver) {
    ;(globalThis as any).ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  }
  // jsdom has no layout engine
  if (!document.elementFromPoint) {
    ;(document as any).elementFromPoint = () => null
  }
  if (!document.elementsFromPoint) {
    ;(document as any).elementsFromPoint = () => []
  }
  if (!Element.prototype.getClientRects) {
    Element.prototype.getClientRects = function () {
      return [] as any
    }
  }
  if (!Range.prototype.getClientRects) {
    Range.prototype.getClientRects = function () {
      return [] as any
    }
  }
  if (!Range.prototype.getBoundingClientRect) {
    Range.prototype.getBoundingClientRect = function () {
      return {
        x: 0,
        y: 0,
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: 0,
        height: 0,
        toJSON: () => ({}),
      } as any
    }
  }
})

describe('YiiEditor', () => {
  let container: HTMLDivElement
  let root: Root

  afterEach(() => {
    act(() => root.unmount())
    container.remove()
  })

  it('mounts and renders content', async () => {
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
    const ref = createRef<YiiEditorHandle>()

    await act(async () => {
      root.render(
        <YiiEditor
          ref={ref}
          content="<p>Hello Yiitap</p>"
          extensions={[OStarterKit.configure(), 'FindAndReplace']}
          showMainMenu
          showBubbleMenu
          showFloatingMenu
          showFindMenu
        />
      )
    })
    // tiptap emits `create` in a setTimeout(0)
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20))
    })

    expect(ref.current?.editor).toBeTruthy()
    expect(container.querySelector('.yiitap-editor')).toBeTruthy()
    expect(container.querySelector('.tiptap, .ProseMirror')).toBeTruthy()
    expect(container.textContent).toContain('Hello Yiitap')
    expect(container.querySelector('.o-main-menu')).toBeTruthy()
    expect(container.querySelector('.o-side-menu')).toBeTruthy()
  })

  it('updates content and emits onUpdate', async () => {
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
    const ref = createRef<YiiEditorHandle>()
    const onUpdate = vi.fn()

    await act(async () => {
      root.render(
        <YiiEditor
          ref={ref}
          content="<p>Hello</p>"
          extensions={[OStarterKit.configure()]}
          onUpdate={onUpdate}
        />
      )
    })
    // tiptap emits `create` in a setTimeout(0), before which updates are ignored
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20))
    })

    await act(async () => {
      ref.current!.editor!.commands.setContent('<p>Changed</p>')
    })

    expect(container.textContent).toContain('Changed')
    expect(onUpdate).toHaveBeenCalled()
  })
})

describe('YiiCodeEditor', () => {
  it('mounts and emits language and code', async () => {
    const container = document.createElement('div')
    document.body.appendChild(container)
    const root = createRoot(container)
    const ref = createRef<YiiCodeEditorHandle>()

    await act(async () => {
      root.render(
        <YiiCodeEditor
          ref={ref}
          content="<pre><code>const a = 1</code></pre>"
        />
      )
    })

    expect(ref.current?.editor).toBeTruthy()
    expect(container.querySelector('.yiitap-code-editor')).toBeTruthy()
    expect(container.textContent).toContain('const a = 1')

    act(() => root.unmount())
    container.remove()
  })
})

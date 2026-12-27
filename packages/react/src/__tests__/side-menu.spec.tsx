// @vitest-environment jsdom
import { describe, it, expect, beforeAll } from 'vitest'
import { act, createRef } from 'react'
import { createRoot } from 'react-dom/client'
import {
  YiiEditor,
  OStarterKit,
  OAiBlock,
  type YiiEditorHandle,
} from '../index'
import { getNodeViewLayoutElement } from '../extensions/side-menu/utils'

beforeAll(() => {
  ;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
  if (!(globalThis as any).ResizeObserver) {
    ;(globalThis as any).ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  }
  if (!(globalThis as any).IntersectionObserver) {
    ;(globalThis as any).IntersectionObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  }
  if (!document.elementFromPoint) {
    ;(document as any).elementFromPoint = () => null
  }
  if (!document.elementsFromPoint) {
    ;(document as any).elementsFromPoint = () => []
  }
  if (!Element.prototype.getClientRects) {
    Element.prototype.getClientRects = () => [] as any
  }
  if (!Range.prototype.getClientRects) {
    Range.prototype.getClientRects = () => [] as any
  }
  if (!Range.prototype.getBoundingClientRect) {
    Range.prototype.getBoundingClientRect = () =>
      ({
        x: 0,
        y: 0,
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: 0,
        height: 0,
        toJSON: () => ({}),
      }) as any
  }
})

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

describe('getNodeViewLayoutElement', () => {
  it('returns a regular element as-is', () => {
    const el = document.createElement('div')
    el.className = 'o-node-view o-callout-view'
    expect(getNodeViewLayoutElement(el)).toBe(el)
  })

  it('descends through display:contents wrappers to the rendered element', () => {
    const wrapper = document.createElement('div')
    wrapper.className = 'react-renderer node-callout'
    wrapper.style.display = 'contents'
    const view = document.createElement('div')
    view.className = 'o-node-view o-callout-view'
    wrapper.appendChild(view)

    expect(getNodeViewLayoutElement(wrapper)).toBe(view)
  })

  it('descends through nested display:contents wrappers', () => {
    const outer = document.createElement('div')
    outer.style.display = 'contents'
    const inner = document.createElement('span')
    inner.style.display = 'contents'
    const leaf = document.createElement('div')
    inner.appendChild(leaf)
    outer.appendChild(inner)

    expect(getNodeViewLayoutElement(outer)).toBe(leaf)
  })

  it('handles empty/undefined input', () => {
    expect(getNodeViewLayoutElement(null)).toBeUndefined()
    expect(getNodeViewLayoutElement(undefined)).toBeUndefined()

    const empty = document.createElement('div')
    empty.style.display = 'contents'
    expect(getNodeViewLayoutElement(empty)).toBe(empty)
  })
})

describe('side menu block recognition with React node views', () => {
  it('resolves the rendered node view for aiBlock, callout, blockquote and table', async () => {
    const container = document.createElement('div')
    document.body.appendChild(container)
    const root = createRoot(container)
    const ref = createRef<YiiEditorHandle>()

    const content = `
<h2>Heading</h2>
<div data-type="aiBlock"><p>AI body</p></div>
<div data-type="callout" icon="🌾" bordercolor="#dddddd" backcolor="#eeeeee"><p>Callout body</p></div>
<blockquote><p>Quote body</p></blockquote>
<table-wrapper><table><tbody><tr><th><p>H</p></th></tr><tr><td><p>C</p></td></tr></tbody></table></table-wrapper>
`

    try {
      await act(async () => {
        root.render(
          <YiiEditor
            ref={ref}
            content={content}
            extensions={[
              OStarterKit.configure({
                UniqueID: true,
                OSlash: false,
              }),
              OAiBlock.configure({ provider: { provider: 'openai' } }),
            ]}
          />
        )
      })
      await act(async () => {
        await wait(150)
      })

      const editor = ref.current?.editor
      expect(editor).toBeTruthy()

      const topBlocks = Array.from(editor!.view.dom.children) as HTMLElement[]

      const headings = topBlocks.filter((el) => el.tagName === 'H2')
      expect(headings.length).toBe(1)

      // Native DOM blocks are recognized directly.
      expect(getNodeViewLayoutElement(headings[0])).toBe(headings[0])

      for (const type of [
        'aiBlock',
        'callout',
        'blockquote',
        'table-wrapper',
      ]) {
        const wrapper = topBlocks.find((el) =>
          el.classList.contains(`node-${type}`)
        )
        expect(wrapper, `top-level node view for ${type}`).toBeTruthy()
        expect(wrapper!.classList.contains('react-renderer')).toBe(true)

        // Emulate the global CSS adapter (`display: contents`).
        wrapper!.style.display = 'contents'
        const layoutElement = getNodeViewLayoutElement(wrapper)
        expect(layoutElement).toBeTruthy()
        expect(layoutElement).not.toBe(wrapper)
        expect(layoutElement!.classList.contains('o-node-view')).toBe(true)

        // Position lookup still relies on ProseMirror's own DOM element.
        const pos = editor!.view.posAtDOM(wrapper!, 0)
        const $pos = editor!.state.doc.resolve(pos)
        const topPos = $pos.depth >= 1 ? $pos.before(1) : pos
        expect(editor!.state.doc.nodeAt(topPos)?.type.name).toBe(type)
        expect(editor!.view.nodeDOM(topPos)).toBe(wrapper)
      }
    } finally {
      await act(async () => {
        root.unmount()
      })
      container.remove()
    }
  })
})

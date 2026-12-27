// @vitest-environment jsdom
import { it, expect, beforeAll } from 'vitest'
import { act, createRef } from 'react'
import { createRoot } from 'react-dom/client'
import {
  YiiEditor,
  OStarterKit,
  OAiBlock,
  OEncryptionKit,
  OUploadManager,
  createSlashSuggestion,
  type YiiEditorHandle,
} from '../index'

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

const content = `
<h1>Rich</h1>
<div icon="🌾" bordercolor="#dddddd" bordercolordark="#333333" backcolor="#eeeeee" backcolordark="rgba(101, 117, 133, 0.16)" data-type="callout"><p>Make writing stand out.</p></div>
<pre><code class="language-javascript">const name = 'JavaScript';</code></pre>
<blockquote><p>Quote me</p></blockquote>
<hr />
<div data-type="column-container"><div data-type="column" style="flex-grow: 1;"><p>Col A</p></div><div data-type="column" style="flex-grow: 1;"><p>Col B</p></div></div>
<table-wrapper><table><tbody><tr><th><p>H1</p></th><th><p>H2</p></th></tr><tr><td><p>A</p></td><td><p>B</p></td></tr></tbody></table></table-wrapper>
<div data-open="true" data-type="toggle-block" class="toggle-block"><h1 data-type="toggle-head" class="toggle-head toggle-head-h1">Toggle</h1><div data-type="toggle-body" class="toggle-body"><p>Body</p></div></div>
<div data-type="aiBlock"><p>AI body</p></div>
<p>Tail paragraph</p>
`

it('mounts a rich document with most extensions', async () => {
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)
  const ref = createRef<YiiEditorHandle>()
  const consoleErrors: string[] = []
  const originalError = console.error
  console.error = (...args: any[]) => {
    consoleErrors.push(args.map(String).join(' '))
  }

  try {
    await act(async () => {
      root.render(
        <YiiEditor
          ref={ref}
          content={content}
          extensions={[
            OStarterKit.configure({
              UniqueID: true,
              OContentGuard: true,
              OSlash: { suggestion: createSlashSuggestion() },
            }),
            OAiBlock.configure({ provider: { provider: 'openai' } }),
            'DatabaseBlock',
            OEncryptionKit.configure({
              OEncryptionMeta: true,
              OEncryptedBlock: true,
              OEncryptedText: false,
            }),
            OUploadManager.configure({}),
            {
              name: 'OCollapsibleHeading',
              configure: { enabled: () => false },
            } as any,
            'FindAndReplace',
            'InlineMath',
            'Markdown',
            'OAudio',
            'OColon',
            'OBlockMath',
            'OColorHighlighter',
            'ODetails',
            'OEmbed',
            'OImage',
            'OModelViewer',
            'OMultiColumn',
            'OShortcut',
            'OToggleBlock',
            'OVideo',
          ]}
          showMainMenu
          showBubbleMenu
          showFloatingMenu
          showFindMenu
        />
      )
    })
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 30))
    })

    expect(ref.current?.editor).toBeTruthy()
    expect(container.querySelector('.o-callout-view')).toBeTruthy()
    expect(container.querySelector('.o-code-block-view, pre')).toBeTruthy()
    expect(container.querySelector('.o-blockquote-view')).toBeTruthy()
    expect(container.querySelector('.o-ai-block-view')).toBeTruthy()
    expect(
      container.querySelector('[data-type="column-container"]')
    ).toBeTruthy()
    expect(
      container.querySelector(
        '.toggle-block-content, [data-type="toggle-head"]'
      )
    ).toBeTruthy()
    expect(container.textContent).toContain('Tail paragraph')

    // table header / cell node views must render as real th / td elements
    expect(container.querySelector('tr > th.o-table-header-view')).toBeTruthy()
    expect(container.querySelector('tr > td.o-table-cell-view')).toBeTruthy()

    // menus
    expect(container.querySelector('.o-main-menu')).toBeTruthy()
    expect(container.querySelector('.o-side-menu')).toBeTruthy()

    expect(consoleErrors).toEqual([])
  } finally {
    console.error = originalError
    act(() => root.unmount())
    container.remove()
  }
})

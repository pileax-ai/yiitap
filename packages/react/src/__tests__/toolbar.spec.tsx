// @vitest-environment jsdom
import { describe, it, expect, beforeAll } from 'vitest'
import { StrictMode, act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { YiiEditor, OMainMenu, OStarterKit, type Editor } from '../index'

beforeAll(() => {
  ;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
  if (!(globalThis as any).ResizeObserver) {
    ;(globalThis as any).ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  }
  if (!document.elementFromPoint) {
    ;(document as any).elementFromPoint = () => null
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

function DemoLike({ onEditor }: { onEditor?: (editor: Editor) => void }) {
  const [editor, setEditor] = useState<Editor | null>(null)
  return (
    <>
      <OMainMenu
        editor={editor && !editor.isDestroyed ? editor : null}
        menu={['bold', 'italic', 'separator', 'heading']}
      />
      <YiiEditor
        content="<p>hello <strong>bold</strong> world</p>"
        extensions={[OStarterKit.configure()]}
        onCreate={(ed) => {
          setEditor(ed)
          onEditor?.(ed)
        }}
      />
    </>
  )
}

describe('OMainMenu toolbar (StrictMode)', () => {
  it('renders buttons, binds active state and runs commands', async () => {
    const container = document.createElement('div')
    document.body.appendChild(container)
    const root = createRoot(container)
    let liveEditor: Editor | null = null

    await act(async () => {
      root.render(
        <StrictMode>
          <DemoLike onEditor={(ed) => (liveEditor = ed)} />
        </StrictMode>
      )
    })
    await act(async () => {
      await wait(120)
    })

    const buttons = Array.from(
      container.querySelectorAll('.o-main-menu button')
    ) as HTMLButtonElement[]
    expect(buttons.length).toBeGreaterThan(0)

    const findBtn = (icon: string) =>
      buttons.find((b) => b.querySelector(`i.icon-${icon}`)) as
        HTMLButtonElement | undefined
    const boldBtn = findBtn('format_bold')
    expect(boldBtn).toBeTruthy()

    expect(liveEditor).toBeTruthy()
    const editor = liveEditor!

    const activeIcons = () =>
      Array.from(
        container.querySelectorAll('.o-main-menu button.is-active')
      ).map((b) => b.querySelector('i')?.className || '')

    // selection inside bold text -> bold button is active
    await act(async () => {
      editor.commands.setTextSelection({ from: 8, to: 10 })
    })
    await act(async () => {
      await wait(80)
    })
    expect(activeIcons().some((c) => c.includes('icon-format_bold'))).toBe(true)

    // selection on plain text "hello" -> bold is not active
    await act(async () => {
      editor.commands.setTextSelection({ from: 1, to: 6 })
    })
    await act(async () => {
      await wait(80)
    })
    expect(activeIcons().some((c) => c.includes('icon-format_bold'))).toBe(
      false
    )

    // clicking the bold button should toggle bold on the selection
    await act(async () => {
      boldBtn!.click()
    })
    await act(async () => {
      await wait(80)
    })
    expect(editor.getHTML()).toContain('<strong>hello</strong>')
    expect(activeIcons().some((c) => c.includes('icon-format_bold'))).toBe(true)

    // clicking again removes bold
    await act(async () => {
      boldBtn!.click()
    })
    await act(async () => {
      await wait(80)
    })
    expect(editor.getHTML()).not.toContain('<strong>hello</strong>')
    expect(activeIcons().some((c) => c.includes('icon-format_bold'))).toBe(
      false
    )

    act(() => root.unmount())
    container.remove()
  })
})

// @vitest-environment jsdom
import { describe, it, expect, beforeAll } from 'vitest'
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { OPopover } from '../index'

beforeAll(() => {
  ;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
})

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function TestPopover({ onClick }: { onClick: () => void }) {
  const [count, setCount] = useState(0)
  return (
    <OPopover
      triggerMode="click"
      trigger={
        <button id="pop-trigger" type="button">
          open
        </button>
      }
    >
      <div id="pop-content">
        <button
          id="pop-btn"
          type="button"
          onClick={() => {
            setCount((c) => c + 1)
            onClick()
          }}
        >
          item {count}
        </button>
      </div>
    </OPopover>
  )
}

describe('OPopover', () => {
  it('dispatches React events from content reparented by tippy', async () => {
    const container = document.createElement('div')
    document.body.appendChild(container)
    const root = createRoot(container)
    let clicks = 0

    await act(async () => {
      root.render(<TestPopover onClick={() => clicks++} />)
    })

    const trigger = container.querySelector('#pop-trigger') as HTMLButtonElement
    expect(trigger).toBeTruthy()

    await act(async () => {
      trigger.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    await act(async () => {
      await wait(250)
    })

    // Content was moved by tippy into a popper appended to <body>
    const popper = document.querySelector('[data-tippy-root]')
    expect(popper).toBeTruthy()
    const btn = document.querySelector('#pop-btn') as HTMLButtonElement
    expect(btn).toBeTruthy()
    expect(popper?.contains(btn)).toBe(true)

    await act(async () => {
      btn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    await act(async () => {
      await wait(50)
    })

    expect(clicks).toBe(1)
    expect(btn.textContent).toContain('item 1')

    act(() => root.unmount())
    container.remove()
  })

  it('keeps outer popover open when clicking content of a nested popover', async () => {
    const container = document.createElement('div')
    document.body.appendChild(container)
    const root = createRoot(container)
    let innerClicks = 0

    function Nested({ onInnerClick }: { onInnerClick: () => void }) {
      return (
        <OPopover
          triggerMode="click"
          trigger={
            <button id="outer-trigger" type="button">
              outer
            </button>
          }
        >
          <div id="outer-content">
            <OPopover
              triggerMode="click"
              trigger={
                <button id="inner-trigger" type="button">
                  inner
                </button>
              }
            >
              <button
                id="inner-btn"
                type="button"
                onClick={() => onInnerClick()}
              >
                emoji
              </button>
            </OPopover>
          </div>
        </OPopover>
      )
    }

    await act(async () => {
      root.render(<Nested onInnerClick={() => innerClicks++} />)
    })

    const outerTrigger = container.querySelector(
      '#outer-trigger'
    ) as HTMLButtonElement
    await act(async () => {
      outerTrigger.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    await act(async () => {
      await wait(250)
    })

    const innerTrigger = document.querySelector(
      '#inner-trigger'
    ) as HTMLButtonElement
    expect(innerTrigger).toBeTruthy()
    await act(async () => {
      innerTrigger.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    await act(async () => {
      await wait(250)
    })

    const innerBtn = document.querySelector('#inner-btn') as HTMLButtonElement
    expect(innerBtn).toBeTruthy()

    const outerPopoverEl = outerTrigger.closest('.o-popover') as any
    expect(outerPopoverEl._tippy?.state.isVisible).toBe(true)

    // Pressing a button inside the nested popper must not hide the outer popover
    await act(async () => {
      innerBtn.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
    })
    await act(async () => {
      await wait(50)
    })
    expect(outerPopoverEl._tippy?.state.isVisible).toBe(true)

    await act(async () => {
      innerBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    await act(async () => {
      await wait(50)
    })
    expect(innerClicks).toBe(1)

    act(() => root.unmount())
    container.remove()
  })
})

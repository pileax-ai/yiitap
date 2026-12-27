// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { Schema } from '@tiptap/pm/model'
import { EditorState, NodeSelection, TextSelection } from '@tiptap/pm/state'
import { handleNodeViewScrollToSelection } from '../utils/editorProps'

const schema = new Schema({
  nodes: {
    doc: { content: 'block+' },
    callout: {
      content: 'paragraph+',
      group: 'block',
      selectable: true,
      parseDOM: [{ tag: 'div' }],
      toDOM: () => ['div', 0],
    },
    paragraph: {
      content: 'text*',
      group: 'block',
      parseDOM: [{ tag: 'p' }],
      toDOM: () => ['p', 0],
    },
    text: { group: 'inline' },
  },
})

function makeDoc() {
  return schema.node('doc', null, [
    schema.node('callout', null, [schema.node('paragraph')]),
  ])
}

describe('handleNodeViewScrollToSelection', () => {
  it('scrolls the rendered node view element for display:contents wrappers', () => {
    const doc = makeDoc()
    const selection = NodeSelection.create(doc, 0)
    const state = EditorState.create({ doc, selection })

    const wrapper = document.createElement('div')
    wrapper.className = 'react-renderer node-callout'
    wrapper.style.display = 'contents'
    wrapper.getBoundingClientRect = () =>
      ({
        x: 0,
        y: 0,
        left: 0,
        top: 0,
        right: 0,
        bottom: 0,
        width: 0,
        height: 0,
        toJSON: () => ({}),
      }) as DOMRect

    const viewEl = document.createElement('div')
    viewEl.className = 'o-node-view o-callout-view'
    const scrollSpy = vi.fn()
    viewEl.scrollIntoView = scrollSpy
    wrapper.appendChild(viewEl)
    document.body.appendChild(wrapper)

    const view = { state, nodeDOM: () => wrapper } as any
    const handled = handleNodeViewScrollToSelection(view)

    expect(handled).toBe(true)
    expect(scrollSpy).toHaveBeenCalledWith({
      block: 'nearest',
      inline: 'nearest',
    })
    wrapper.remove()
  })

  it('leaves regular DOM node selections to ProseMirror', () => {
    const doc = makeDoc()
    const selection = NodeSelection.create(doc, 0)
    const state = EditorState.create({ doc, selection })

    const el = document.createElement('div')
    el.getBoundingClientRect = () =>
      ({
        x: 0,
        y: 100,
        left: 0,
        top: 100,
        right: 100,
        bottom: 140,
        width: 100,
        height: 40,
        toJSON: () => ({}),
      }) as DOMRect

    const view = { state, nodeDOM: () => el } as any
    expect(handleNodeViewScrollToSelection(view)).toBe(false)
  })

  it('ignores text selections', () => {
    const doc = makeDoc()
    const selection = TextSelection.create(doc, 2)
    const state = EditorState.create({ doc, selection })

    const el = document.createElement('div')
    const view = { state, nodeDOM: () => el } as any
    expect(handleNodeViewScrollToSelection(view)).toBe(false)
  })
})

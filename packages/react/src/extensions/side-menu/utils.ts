/**
 * Side menu utils
 *
 * @author YousefED@BlockNote
 * see https://github.com/TypeCellOS/BlockNote/blob/main/packages/core/src/extensions/SideMenu/SideMenuPlugin.ts
 */
import type { Editor } from '@tiptap/core'
import type { EditorView } from '@tiptap/pm/view'
import type { Node, NodeType } from '@tiptap/pm/model'
import type { Selection } from '@tiptap/pm/state'

export function getNodeElementFromCoords(
  coords: { left: number; top: number },
  view: EditorView
) {
  const pos = view?.posAtCoords(coords)

  if (!pos) {
    return undefined
  }
  // let node = view.domAtPos(pos.pos).node as HTMLElement
  let node = getNodeElementFromPos(pos.pos, view)

  if (node === view.dom) {
    // mouse over root
    return undefined
  }

  // Top Level node
  while (node && node.parentNode && node.parentNode !== view.dom) {
    node = node.parentNode as HTMLElement
  }
  if (!node) {
    return undefined
  }

  return node
}

export function getNodeElementFromPos(pos: number, view: EditorView) {
  const node = view.nodeDOM(pos) || view.domAtPos(pos).node
  return node as HTMLElement
}

/**
 * Resolve the element that actually has a layout box for a top-level node.
 *
 * `@tiptap/react` wraps every node view in a `.react-renderer` element, which
 * Yiitap makes `display: contents` (see `@yiitap/shared` styles) so it does not
 * participate in layout like the Vue node view root does. Such wrappers have an
 * empty bounding rect, so anything relying on layout (tippy positioning,
 * class names used by side-menu logic) must look at the rendered child instead.
 * Position lookup via ProseMirror's `docView` must still use the wrapper itself.
 */
export function getNodeViewLayoutElement(
  element: HTMLElement | null | undefined
): HTMLElement | undefined {
  if (!element || element.nodeType !== 1) {
    return undefined
  }

  let current: HTMLElement | null = element
  while (
    current &&
    current.nodeType === 1 &&
    typeof window !== 'undefined' &&
    window.getComputedStyle(current).display === 'contents'
  ) {
    const child = current.firstElementChild as HTMLElement | null
    if (!child) {
      break
    }
    current = child
  }

  return current ?? undefined
}

export function getNodeViewElementFromCoords(
  coords: { left: number; top: number },
  view: EditorView
) {
  return getNodeViewLayoutElement(getNodeElementFromCoords(coords, view))
}

export function getNodeViewElementFromPos(pos: number, view: EditorView) {
  let node = view.domAtPos(pos).node
  if ((node as HTMLElement)?.className?.indexOf('view') >= 0) {
    return node as HTMLElement
  }
  while (node?.parentElement) {
    node = node.parentElement as HTMLElement
    if ((node as HTMLElement)?.className?.indexOf('view') >= 0) {
      break
    }
  }

  return node as HTMLElement
}

export function getNodePosFromCoords(
  coords: { left: number; top: number },
  view: EditorView
) {
  const node = getNodeElementFromCoords(coords, view)

  if (node && node.nodeType === 1) {
    // TODO: this uses undocumented PM APIs? do we need this / let's add docs?
    const docView = (view as any).docView
    const desc = docView.nearestDesc(node, true)
    if (!desc || desc === docView) {
      return null
    }
    return desc.posBefore
  }
  return null
}

export function getNodePosFromSelection(selection: Selection, doc: Node) {
  // Absolute positions just before the first block spanned by the selection, and just after the last block. Having the
  // selection start and end just before and just after the target blocks ensures no whitespace/line breaks are left
  // behind after dragging & dropping them.
  let beforeFirstBlockPos: number
  let afterLastBlockPos: number

  // Even the user starts dragging blocks but drops them in the same place, the selection will still be moved just
  // before & just after the blocks spanned by the selection, and therefore doesn't need to change if they try to drag
  // the same blocks again. If this happens, the anchor & head move out of the block content node they were originally
  // in. If the anchor should update but the head shouldn't and vice versa, it means the user selection is outside a
  // block content node, which should never happen.
  const selectionStartInBlockContent =
    doc.resolve(selection.from).node().type.spec.group === 'blockContent'
  const selectionEndInBlockContent =
    doc.resolve(selection.to).node().type.spec.group === 'blockContent'

  // Ensures that entire outermost nodes are selected if the selection spans multiple nesting levels.
  const minDepth = Math.min(selection.$anchor.depth, selection.$head.depth)

  if (selectionStartInBlockContent && selectionEndInBlockContent) {
    // Absolute positions at the start of the first block in the selection and at the end of the last block. User
    // selections will always start and end in block content nodes, but we want the start and end positions of their
    // parent block nodes, which is why minDepth - 1 is used.
    const startFirstBlockPos = selection.$from.start(minDepth - 1)
    const endLastBlockPos = selection.$to.end(minDepth - 1)

    // Shifting start and end positions by one moves them just outside the first and last selected blocks.
    beforeFirstBlockPos = doc.resolve(startFirstBlockPos - 1).pos
    afterLastBlockPos = doc.resolve(endLastBlockPos + 1).pos
  } else {
    beforeFirstBlockPos = selection.from
    afterLastBlockPos = selection.to
  }

  return { from: beforeFirstBlockPos, to: afterLastBlockPos }
}

export type BlockInfoWithoutPositions = {
  id: string
  node: Node
  contentNode: Node
  contentType: NodeType
  numChildBlocks: number
}

export type BlockInfo = BlockInfoWithoutPositions & {
  startPos: number
  endPos: number
  depth: number
}

export function getNodeInfo(blockContainer: Node): BlockInfoWithoutPositions {
  const id = blockContainer.attrs['id']
  const contentNode = blockContainer.firstChild!
  const contentType = contentNode.type
  const numChildBlocks =
    blockContainer.childCount === 2 ? blockContainer.lastChild!.childCount : 0

  return {
    id,
    node: blockContainer,
    contentNode,
    contentType,
    numChildBlocks,
  }
}

export function getNodeInfoFromPos(doc: Node, pos: number): BlockInfo {
  // If the position is outside the outer block group, we need to move it to the
  // nearest block. This happens when the collaboration plugin is active, where
  // the selection is placed at the very end of the doc.
  // console.log('doc', doc)
  const outerBlockGroupStartPos = 1
  const outerBlockGroupEndPos = doc.nodeSize - 2
  if (pos <= outerBlockGroupStartPos) {
    pos = outerBlockGroupStartPos + 1

    while (
      doc.resolve(pos).parent.type.name !== 'blockContainer' &&
      pos < outerBlockGroupEndPos
    ) {
      pos++
    }
  } else if (pos >= outerBlockGroupEndPos) {
    pos = outerBlockGroupEndPos - 1

    while (
      doc.resolve(pos).parent.type.name !== 'blockContainer' &&
      pos > outerBlockGroupStartPos
    ) {
      pos--
    }
  }

  // This gets triggered when a node selection on a block is active, i.e. when
  // you drag and drop a block.
  if (doc.resolve(pos).parent.type.name === 'blockGroup') {
    pos++
  }

  const $pos = doc.resolve(pos)

  const maxDepth = $pos.depth
  let node = $pos.node(maxDepth)
  let depth = maxDepth

  while (true) {
    if (depth < 0) {
      throw new Error(
        'Could not find blockContainer node. This can only happen if the underlying BlockNote schema has been edited.'
      )
    }

    if (node.type.name === 'blockContainer') {
      break
    }

    depth -= 1
    node = $pos.node(depth)
  }

  const { id, contentNode, contentType, numChildBlocks } = getNodeInfo(node)

  const startPos = $pos.start(depth)
  const endPos = $pos.end(depth)

  return {
    id,
    node,
    contentNode,
    contentType,
    numChildBlocks,
    startPos,
    endPos,
    depth,
  }
}

// Todo: not working
export function getNodeInfoFromCoords(
  editor: Editor,
  view: EditorView,
  coords: { left: number; top: number }
): BlockInfo {
  const pos = getNodePosFromCoords(coords, view)
  return getNodeInfoFromPos(editor.state.doc, pos)
}

export type NodeInfo = {
  node: Node | null
  pos: number
}

/**
 * Get top level node
 * @param coords
 * @param editor
 */
export function getTopNodeFromCoords(
  coords: { left: number; top: number },
  editor: Editor
): NodeInfo {
  const pos = getNodePosFromCoords(coords, editor.view)
  if (typeof pos === 'number' && pos >= 0) {
    return {
      node: editor.state.doc.nodeAt(pos),
      pos: pos,
    }
  } else {
    return {
      node: null,
      pos: pos,
    }
  }
}

export function getNodeFromCoords(
  coords: { left: number; top: number },
  editor: Editor
): NodeInfo {
  const { view, state } = editor

  const posResult = view.posAtCoords({
    left: coords.left,
    top: coords.top,
  })

  // Return null if coordinates are outside the editor or no position found
  if (!posResult || posResult.pos === null) {
    return { node: null, pos: -1 }
  }

  const { pos } = posResult
  const $pos = state.doc.resolve(pos)

  /**
   * If depth is 0, we are at the top level (doc).
   * We need at least depth 1 to have a valid block node inside the editor.
   */
  let depth = $pos.depth

  if (depth === 0) {
    // Attempt to find the first child node at the root if possible
    const node = state.doc.nodeAt(pos) || state.doc.firstChild
    return {
      node: node,
      pos: 0,
    }
  }

  let node = $pos.node(depth)

  /**
   * If the resolved node is a text node, move up to the parent block.
   * Also ensure we don't go above depth 1.
   */
  if (node.isText && depth > 0) {
    depth -= 1
    node = $pos.node(depth)
  }

  return {
    node: node,
    pos: $pos.before(depth),
  }
}

/**
 * Resolve the element that actually has a layout box for a rendered node view.
 *
 * `@tiptap/react` wraps every node view in a `.react-renderer` element, which
 * Yiitap makes `display: contents` (see `@yiitap/shared` styles) so it does not
 * participate in layout like the Vue node view root does. Such wrappers have an
 * empty bounding rect, so anything relying on layout (tippy positioning,
 * class names used by side-menu logic, scrollIntoView) must look at the rendered
 * child instead. Position lookup via ProseMirror's `docView` must still use the
 * wrapper itself.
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

import { Node, mergeAttributes } from '@tiptap/core'
import { VueNodeViewRenderer } from '@tiptap/vue-3'
import View from './view.vue'

export interface InsertDatabaseOptions {
  databaseId?: string
  viewId?: string
  defaultSourceName?: string
}

export interface UpdateDatabaseOptions {
  databaseId?: string
  viewId?: string
  defaultSourceName?: string
}

export interface DatabaseBlockOptions {
  HTMLAttributes: Record<string, any>
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    databaseBlock: {
      /**
       * Insert a database node
       */
      insertDatabaseBlock: (options: InsertDatabaseOptions) => ReturnType
      /**
       * Update a database
       */
      updateDatabaseBlock: (options: UpdateDatabaseOptions) => ReturnType
    }
  }
}

export const DatabaseBlock = Node.create<DatabaseBlockOptions>({
  name: 'databaseBlock',
  group: 'block',
  atom: true,
  draggable: true,
  selectable: true,
  isolating: true,

  addOptions() {
    return {
      HTMLAttributes: {},
    }
  },

  addAttributes() {
    return {
      databaseId: {
        default: null,
        parseHTML: (element) => element.getAttribute('data-database-id'),
        renderHTML: (attributes) => {
          if (!attributes.databaseId) return {}
          return { 'data-database-id': attributes.databaseId }
        },
      },
      viewId: {
        default: null,
        parseHTML: (element) => element.getAttribute('data-view-id'),
        renderHTML: (attributes) => {
          if (!attributes.viewId) return {}
          return { 'data-view-id': attributes.viewId }
        },
      },
      defaultSourceName: {
        default: null,
        parseHTML: (element) =>
          element.getAttribute('data-default-source-name'),
        renderHTML: (attributes) => {
          if (!attributes.defaultSourceName) return {}
          return { 'data-default-source-name': attributes.defaultSourceName }
        },
      },
    }
  },

  parseHTML() {
    return [
      {
        tag: 'div[data-type="database-block"]',
      },
    ]
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
        'data-type': 'database-block',
      }),
    ]
  },

  /**
   * Use the same token name for parsing/rendering
   */
  markdownTokenName: 'databaseBlock',

  parseMarkdown: (token, helpers) => {
    // Directly create the node using attributes extracted by tokenizer
    return helpers.createNode('databaseBlock', {
      databaseId: token.databaseId,
      viewId: token.viewId,
      defaultSourceName: token.defaultSourceName,
    })
  },

  renderMarkdown: (node) => {
    const databaseId = node.attrs?.databaseId ?? ''
    const viewId = node.attrs?.viewId ?? ''
    const defaultSourceName = node.attrs?.defaultSourceName ?? ''
    return `<database-block database-id="${databaseId}" view-id="${viewId}" default-source-name="${defaultSourceName}">></database-block>`
  },

  markdownTokenizer: {
    name: 'databaseBlock',
    level: 'block', // Force it to be treated as a block node to avoid RangeError
    // Locate the start of the tag
    start: (databaseId: string) =>
      databaseId.match(/<database-block/)?.index ?? -1,
    tokenize(src: string) {
      // Regex to capture the entire tag and its attributes
      const match =
        /^<database-block\b([^>]*)><\/database-block>\s*(?:\n|$)/i.exec(src)
      if (!match) return undefined

      const attrsStr = match[1]
      const databaseIdMatch = attrsStr?.match(/database-id="([^"]*)"/i)
      const viewIdMatch = attrsStr?.match(/view-id="([^"]*)"/i)
      const defaultSourceNameMatch = attrsStr?.match(
        /default-source-name="([^"]*)"/i
      )

      return {
        type: 'databaseBlock',
        raw: match[0],
        databaseId: databaseIdMatch ? databaseIdMatch[1] : '',
        viewId: viewIdMatch ? viewIdMatch[1] : '',
        defaultSourceName: defaultSourceNameMatch
          ? defaultSourceNameMatch[1]
          : '',
      }
    },
  },

  addCommands() {
    return {
      insertDatabaseBlock:
        (options) =>
        ({ commands }) => {
          return commands.insertContent({
            type: this.name,
            attrs: {
              databaseId: options.databaseId ?? null,
              viewId: options.viewId ?? null,
              defaultSourceName: options.defaultSourceName ?? null,
            },
          })
        },
      updateDatabaseBlock:
        (options) =>
        ({ commands }) => {
          return commands.updateAttributes(this.name, {
            ...(options.databaseId !== undefined && {
              databaseId: options.databaseId,
            }),
            ...(options.viewId !== undefined && {
              viewId: options.viewId,
            }),
            ...(options.defaultSourceName !== undefined && {
              defaultSourceName: options.defaultSourceName,
            }),
          })
        },
    }
  },

  addNodeView() {
    return VueNodeViewRenderer(View)
  },
})

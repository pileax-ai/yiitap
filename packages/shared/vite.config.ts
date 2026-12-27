import { defineConfig } from 'vite'

const globals: Record<string, string> = {
  '@tiptap/core': 'TiptapCore',
  '@tiptap/pm/model': 'TiptapPmModel',
  '@yiitap/core': 'YiitapCore',
  uuid: 'Uuid',
}

export default defineConfig({
  build: {
    target: 'esnext',
    lib: {
      name: 'YiitapShared',
      entry: 'src/index.ts',
      formats: ['es', 'cjs', 'iife'],
      fileName: (format) => {
        switch (format) {
          case 'es':
            return 'index.mjs'
          case 'cjs':
            return 'index.cjs'
          case 'iife':
            return 'index.js'
          default:
            return 'index.js'
        }
      },
      cssFileName: 'style',
    },
    minify: true,
    rollupOptions: {
      external: [/^@tiptap\//, '@yiitap/core', 'uuid'],
      output: {
        banner: `
/**
 *  Copyright ${new Date(Date.now()).getFullYear()} Yiitap
 *  @license MIT
**/
`,
        exports: 'named',
        globals: (id) => globals[id] || id,
      },
    },
  },
})

/// <reference types="vitest"/>
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import Inspect from 'vite-plugin-inspect'
import { visualizer } from 'rollup-plugin-visualizer'
import { fileURLToPath } from 'url'

export default defineConfig({
  plugins: [
    react(),
    Inspect({
      build: true,
      outputDir: '.analysis/inspect',
    }),
    visualizer({
      filename: '.analysis/visualizer/stats.html',
    }),
  ],
  optimizeDeps: {
    include: ['mermaid'],
  },
  build: {
    lib: {
      name: 'YiiEditor',
      entry: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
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
      cssFileName: 'react',
    },
    minify: true,
    sourcemap: true,
    rollupOptions: {
      external: [
        'react',
        'react-dom',
        'react-dom/client',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        /^@tiptap\/.*/,
        /^@yiitap\/.*/,
        '@mermaid-js/layout-elk',
        'katex',
        'lowlight',
        'markdown-it',
        'mermaid',
        'yjs',
      ],
      output: {
        banner: `
/**
 *  Copyright ${new Date(Date.now()).getFullYear()} Yiitap
 *  @license MIT
**/
`,
        exports: 'named',
        globals: (id) => {
          // Manual
          const map: Record<string, string> = {
            react: 'React',
            'react-dom': 'ReactDOM',
            'react-dom/client': 'ReactDOM',
            'react/jsx-runtime': 'ReactJSXRuntime',
            yjs: 'Yjs',
            mermaid: 'Mermaid',
            katex: 'Katex',
            'markdown-it': 'MarkdownIt',
          }
          if (map[id]) return map[id]

          // Tiptap, camel naming
          // example: @tiptap/extension-bold -> TiptapExtensionBold
          return (
            'Custom' +
            id
              .replace(/^@/, '')
              .replace(/[-/](.)/g, (_, c) => c.toUpperCase())
              .replace(/[^a-zA-Z0-9]/g, '')
          )
        },
      },
    },
  },
})

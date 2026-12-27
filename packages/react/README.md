# @yiitap/react
[![Version](https://img.shields.io/npm/v/@yiitap/react.svg?label=version)](https://www.npmjs.com/package/@yiitap/react)
[![Downloads](https://img.shields.io/npm/dm/@yiitap/react.svg)](https://npmcharts.com/compare/yiitap?minimal=true)
[![License](https://img.shields.io/npm/l/@yiitap/react.svg)](https://github.com/pileax-ai/yiitap/blob/main/LICENSE)

## Introduction
Yiitap is a WYSIWYG rich-text block-based editor built on top of [tiptap](https://tiptap.dev).
This package is the React implementation of Yiitap (`@yiitap/vue` is the Vue counterpart).

## Installation
```shell
pnpm install @yiitap/react
```

## Quick start
```tsx
import { useRef } from 'react'
import {
  YiiEditor,
  OStarterKit,
  OAiBlock,
  createSlashSuggestion,
  type YiiEditorHandle,
} from '@yiitap/react'

export default function App() {
  const editorRef = useRef<YiiEditorHandle>(null)

  const aiOptions = {
    provider: { provider: 'openai' },
    onStreamingChatCompletion: async ({ messages, onChunk }) => {
      // stream tokens from your LLM provider and call onChunk(chunk)
      return ''
    },
  }

  return (
    <YiiEditor
      ref={editorRef}
      content=""
      showMainMenu
      showBubbleMenu
      showFloatingMenu
      showFindMenu
      extensions={[
        OStarterKit.configure({
          OSlash: { suggestion: createSlashSuggestion() },
        }),
        OAiBlock.configure(aiOptions),
      ]}
      aiOptions={aiOptions}
      onUpdate={({ editor }) => {
        console.log(editor.getJSON())
      }}
    />
  )
}
```

## Official Documentation
Documentation can be found on the [Yiitap website](https://yiitap.pileax.ai).

## License
Yiitap is open sourced software licensed under the [MIT license](https://github.com/pileax-ai/yiitap/blob/main/LICENSE).

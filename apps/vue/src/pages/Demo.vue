<template>
  <section class="page-demo" :class="{ dark: darkMode }">
    <n-drawer
      v-model:show="showDrawer"
      :default-width="400"
      placement="right"
      resizable
    >
      <n-drawer-content title="Yii Editor" closable>
        <n-form ref="form" label-placement="left" label-width="auto">
          <h3>General</h3>
          <n-divider />
          <n-form-item label="Language">
            <n-select v-model:value="locale" :options="SupportLanguages" />
          </n-form-item>
          <n-form-item label="Mode">
            <n-switch v-model:value="darkMode" @update:value="onMode">
              <template #checked> Dark </template>
              <template #unchecked> Light </template>
            </n-switch>
          </n-form-item>
          <n-form-item label="Edit">
            <n-switch v-model:value="editable">
              <template #checked> Editable </template>
              <template #unchecked> Readonly </template>
            </n-switch>
          </n-form-item>
          <n-form-item label="Heading Collapsible">
            <n-switch v-model:value="headingCollapsible">
              <template #checked> Enable </template>
              <template #unchecked> Disable </template>
            </n-switch>
          </n-form-item>
          <n-form-item label="Collaboration">
            <n-switch v-model:value="collaboration">
              <template #checked> Enable </template>
              <template #unchecked> Disable </template>
            </n-switch>
          </n-form-item>
          <n-form-item label="Content">
            <n-select v-model:value="source" :options="sourceList" />
          </n-form-item>

          <h3>AI</h3>
          <n-divider />
          <n-form-item label="AI Provider">
            <n-select
              v-model:value="aiOption.provider"
              :options="aiProviders"
            />
          </n-form-item>
          <n-form-item label="Base URL" v-if="aiOption.provider === 'custom'">
            <n-input v-model:value="aiOption.baseURL" placeholder="baseURL" />
          </n-form-item>
          <n-form-item label="API Key">
            <n-input v-model:value="aiOption.apiKey" placeholder="apiKey" />
          </n-form-item>

          <template v-if="collaboration">
            <h3>Collaboration</h3>
            <n-divider />
            <n-form-item label="Document Name">
              <n-input
                v-model:value="documentName"
                placeholder="Document Name"
              />
            </n-form-item>
            <n-form-item label="Provider URL">
              <n-input v-model:value="providerUrl" placeholder="Provider URL" />
            </n-form-item>
            <n-form-item label="Provider Token">
              <n-input
                v-model:value="providerToken"
                placeholder="Provider Token"
              />
            </n-form-item>
          </template>

          <h3>Pages</h3>
          <n-divider />
          <n-menu :options="menuOptions" />
        </n-form>
      </n-drawer-content>
    </n-drawer>

    <section class="toolbar-container">
      <header>
        <section class="info">
          <div class="logo">
            <a href="https://yiitap.pileax.ai" target="_blank">
              <img src="/logo.png" alt="Logo" />
            </a>
          </div>
          <div class="title">Yiitap</div>
          <div class="version">
            <version-badge package="@yiitap/vue" />
          </div>
        </section>
        <section class="actions">
          <n-button quaternary @click="onGithub">
            <o-icon name="github" />
          </n-button>
          <n-button quaternary @click="onToggleDrawer">
            <o-icon name="settings" />
          </n-button>
        </section>
      </header>
      <div class="toolbar">
        <o-main-menu
          :editor="yiiEditor?.editor"
          :menu="editorOptions.mainMenu"
          :data-theme="darkMode ? 'dark' : ''"
        />
      </div>
    </section>
    <section class="content-container" @scroll="onScroll">
      <section class="layout page">
        <YiiEditor
          ref="yiiEditor"
          class="layout-content"
          v-bind="editorOptions"
          @update="onUpdate"
          :key="editorKey"
          v-if="!collaboration || collabReady"
        />

        <aside class="layout-right">
          <div class="sticky-top">
            <o-find-menu :editor="yiiEditor.editor" v-if="yiiEditor?.editor" />
            <o-doc-toc
              ref="tocRef"
              :editor="yiiEditor?.editor"
              :max-level="3"
              @doc-scroll="onDocScroll"
              @heading-click="onHeadingClick"
            />
          </div>
        </aside>
      </section>
    </section>
  </section>
</template>

<script setup lang="ts">
import { computed, ref, watch, shallowRef, onBeforeMount } from 'vue'
import {
  NButton,
  NDivider,
  NDrawer,
  NDrawerContent,
  NForm,
  NFormItem,
  NInput,
  NMenu,
  NSelect,
  NSwitch,
} from 'naive-ui'
import '@google/model-viewer'
import {
  DefaultBlockMenuOptions,
  YiiEditor,
  OAiBlock,
  ODocToc,
  OEncryptionKit,
  OIcon,
  OMainMenu,
  OFindMenu,
  OStarterKit,
  OUploadManager,
  createSlashSuggestion,
  removeHtmlAttributes,
  type AiOptions,
  type SideMenuAddType,
} from '@yiitap/vue'
import type { Editor, ExtensionsProp } from '@yiitap/vue'
import { SupportLanguages } from '@yiitap/i18n'
import { HocuspocusProvider } from '@hocuspocus/provider'
import * as Y from 'yjs'
import { getData } from '@/data'
import useAi from '@/hooks/useAi'
import VersionBadge from '../components/VersionBadge.vue'
import 'katex/dist/katex.min.css'
import { menuOptions } from '@/constants/menu'
import { ODatabaseBlock } from '@/editor/extensions'

const emit = defineEmits(['mode'])

const { aiOption, onStreamingChatCompletion } = useAi()

const yiiEditor = ref<InstanceType<typeof YiiEditor>>()
const tocRef = ref<InstanceType<typeof ODocToc>>()
const locale = ref('en-US')
const darkMode = ref(false)
const editable = ref(true)
const headingCollapsible = ref(true)
const source = ref('default')
const showDrawer = ref(false)

// Collaboration
const ydoc = shallowRef<Y.Doc | null>(null)
const hpProvider = shallowRef<HocuspocusProvider | null>(null)

const collaboration = ref(false)
const documentName = ref('note@2b590c99-18ad-45bb-a4dd-d1ebdf2adcb3')
const providerUrl = ref('ws://localhost:9621')
const providerToken = ref('')
const collabReady = ref(false)
const DEBUG = true

const aiOptions = computed(() => {
  return {
    provider: {
      provider: aiOption.value.provider,
    },
    onStreamingChatCompletion: onStreamingChatCompletion,
  } as AiOptions
})

const editorOptions = computed(() => {
  const extensions: ExtensionsProp[] = [
    OStarterKit.configure({
      UniqueID: true,
      OContentGuard: true,
      OSlash: {
        suggestion: createSlashSuggestion({
          // exclude: ['modelViewer'],
          // customFilter: (item) => item.value !== 'heading',
        }),
      },
    }),
    OAiBlock.configure(aiOptions.value),
    ODatabaseBlock,
    OEncryptionKit.configure({
      OEncryptionMeta: true,
      OEncryptedBlock: true,
      OEncryptedText: false,
    }),
    OUploadManager.configure({
      onUpload: onUpload,
    }),
    {
      name: 'OCollapsibleHeading',
      configure: {
        enabled: () => headingCollapsible.value,
      },
    },
    'FindAndReplace',
    'InlineMath',
    'Markdown',
    'OAudio',
    'OColon',
    'OBlockMath',
    'OColorHighlighter',
    // 'ODetails',
    'OEmbed',
    'OImage',
    'OModelViewer',
    'OMultiColumn',
    'OShortcut',
    'OToggleBlock',
    'OVideo',
  ]
  if (collabReady.value) {
    extensions.push(
      {
        name: 'Collaboration',
        configure: {
          document: ydoc.value,
        },
      },
      {
        name: 'CollaborationCaret',
        configure: {
          provider: hpProvider.value,
          user: {
            name: 'User Name',
            color: '#f783ac',
          },
        },
      }
    )
  }

  return {
    aiOptions: aiOptions.value,
    locale: locale.value,
    darkMode: darkMode.value,
    editable: editable.value,
    content: collabReady.value ? '' : content.value,
    showMainMenu: false,
    showBubbleMenu: true,
    showFloatingMenu: true,
    sideMenu: {
      show: true,
      add: 'menu' as SideMenuAddType,
      addMenuOptions: {
        ...DefaultBlockMenuOptions,
        modelViewer: false,
      },
    },
    collapsible: headingCollapsible.value,
    pageView: 'page',
    mainMenu: [
      'bold',
      'italic',
      'text-format-dropdown',
      'separator',
      'heading',
      'font-family',
      'text-color-dropdown',
      'color',
      'background-color',
      'highlight',
      'clearFormat',
      'separator',
      'align-dropdown',
      'separator',
      'horizontalRule',
      'blockquote',
      'details',
      'toggle-list',
      'list-dropdown',
      'codeBlock',
      'table',
      'callout',
      'emoji',
      'aiBlock',
      'separator',
      'modelViewer',
      'extension-dropdown',
    ],
    collab: {
      enabled: collaboration.value,
    },
    extensions: extensions,
  }
})

const editorKey = computed(() => {
  return collaboration.value ? 'collaboration' : 'normal'
})

const content = computed(() => {
  return getData(source.value, locale.value as 'en')
})

const sourceList = computed(() => {
  return [
    { label: 'Default', value: 'default' },
    { label: 'Empty', value: 'empty' },
    { label: 'Callout', value: 'callout' },
    { label: 'Code Block', value: 'codeBlock' },
    { label: 'Encrypted Block', value: 'encryptedBlock' },
    { label: 'Diagram', value: 'diagram' },
    { label: 'Audio', value: 'audio' },
    { label: 'Image', value: 'image' },
    { label: 'Media', value: 'media' },
    { label: 'ModelViewer', value: 'modelViewer' },
    { label: 'MultiColumn', value: 'multiColumn' },
    { label: 'Table', value: 'table' },
    { label: 'Toggle Block', value: 'toggleBlock' },
    { label: 'JSON', value: 'json' },
  ]
})

const aiProviders = computed(() => {
  return [
    {
      label: 'OpenAI',
      value: 'openai',
      baseURL: '',
    },
    {
      label: 'DeepSeek',
      value: 'deepseek',
      baseURL: 'https://api.deepseek.com/v1',
    },
    {
      label: 'Custom',
      value: 'custom',
      baseURL: '',
    },
  ]
})

const editor = computed(() => {
  return yiiEditor.value?.editor
})

function init() {
  try {
    locale.value = localStorage.getItem('yiitap.locale') || 'en-US'
    providerToken.value = localStorage.getItem('yiitap.token') || ''
    collaboration.value =
      localStorage.getItem('yiitap.collaboration') === 'true'
    const aiOptionString = localStorage.getItem('yiitap.ai.option')
    if (aiOptionString) {
      aiOption.value = JSON.parse(aiOptionString)
    }

    initSource()
    initCollab()
  } catch (e) {
    // ignore
  }
}

function initSource() {
  const urlParams = new URLSearchParams(window.location.search)
  const s = urlParams.get('source')
  if (s && sourceList.value.find((i) => i.value === s)) {
    source.value = s
  } else {
    source.value = localStorage.getItem('yiitap.source') || 'default'
  }
}

async function initCollab() {
  if (!collaboration.value) return
  resetCollab()

  const doc = new Y.Doc()
  const provider = new HocuspocusProvider({
    url: providerUrl.value,
    name: documentName.value,
    document: doc,
    token: providerToken.value,
    onConnect() {
      console.log('Hocuspocus connected')
      collabReady.value = true
    },
  })
  ydoc.value = doc
  hpProvider.value = provider
}

function resetCollab() {
  if (hpProvider.value) {
    hpProvider.value.destroy()
    ydoc.value?.destroy()
  }

  hpProvider.value = null
  ydoc.value = null
  collabReady.value = false
}

function onToggleDrawer() {
  showDrawer.value = !showDrawer.value
}

function onGithub() {
  window.open('https://github.com/pileax-ai/yiitap', '_blank')
}

function onUpload(file: File, type: string): Promise<string> {
  return new Promise((resolve, reject) => {
    // Upload mock
    setTimeout(() => {
      try {
        // Create a temporary local URL for the file
        const url = URL.createObjectURL(file)
        resolve(url)
      } catch (error) {
        reject(new Error('Failed to generate mock URL'))
      }
    }, 1000)
  })
}

function onMode() {
  emit('mode', darkMode.value)
}

function onUpdate({ editor }: { editor: Editor }) {
  // Get content of editor
  // console.log(editor.getJSON())
  // console.log(editor.getHTML())

  // markdown
  // const markdown = editor.markdown?.serialize(editor.getJSON())
  // console.log(markdown)

  if (import.meta.env.DEV && DEBUG) {
    console.debug(removeHtmlAttributes(editor.getHTML(), '[data-id]'))
    console.debug(editor.getJSON())
  }
}

function onScroll(event: Event) {
  tocRef.value?.onScroll(event)
}

function onDocScroll(event: Event) {
  // If docScroll event not emitted, use tocRef.value?.onScroll(event) to update toc progress when scrolling.
  // console.debug('docScroll', event)
}

function onHeadingClick(heading: Indexable) {
  console.log('heading click', heading)
}

watch(locale, (newValue) => {
  if (!collaboration.value) {
    yiiEditor.value?.editor.commands.setContent(content.value, {
      emitUpdate: true,
    })
  }
  localStorage.setItem('yiitap.locale', newValue)
})

watch(source, (newValue) => {
  localStorage.setItem('yiitap.source', newValue)
  if (editor.value) {
    let sanitizedContent = content.value

    // 1. User manually sanitize the content
    // if (null !== sanitizedContent && typeof sanitizedContent === 'object') {
    //   sanitizedContent = sanitizeNodes(
    //     sanitizedContent,
    //     editor.value.extensionManager.extensions
    //   )
    // }

    // 2. Use setContentSafely provided by ContentGuard
    if (typeof editor.value.commands.setContentSafely === 'function') {
      editor.value.commands.setContentSafely(sanitizedContent, {
        emitUpdate: true,
      })
    } else {
      editor.value.commands.setContent(sanitizedContent, {
        emitUpdate: true,
      })
    }
  }
})

watch(headingCollapsible, () => {
  editor.value?.view.dispatch(editor.value?.state.tr)
})

watch(providerToken, (newValue) => {
  localStorage.setItem('yiitap.token', newValue)
})

watch(collaboration, (newValue) => {
  if (newValue) {
    initCollab()
  } else {
    resetCollab()
  }
  localStorage.setItem('yiitap.collaboration', `${newValue}`)
})

watch(
  aiOption,
  (newValue) => {
    localStorage.setItem('yiitap.ai.option', JSON.stringify(aiOption.value))
  },
  { deep: true }
)

watch(editor, (newValue) => {
  if (import.meta.env.DEV) {
    // Access properties exposed by YiiEditor
    // console.debug('editor', yiiEditor.value?.editor)
    const extensions = yiiEditor.value?.editor.extensionManager.extensions
    console.debug('extensions', extensions)

    if (extensions) {
      const nodes = extensions
        .filter((ext) => ext.type === 'node')
        .map((ext) => ext.name)
      console.log('nodes', nodes)
    }
    // console.debug('darkMode', yiiEditor.value?.darkMode)
    // console.debug('local', yiiEditor.value?.local)
  }
})

onBeforeMount(() => {
  init()
})
</script>

<style lang="scss">
.page-demo {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  overflow: hidden;
  color: var(--yii-color-accent);
  background: var(--yii-bg-color);

  .toolbar-container {
    height: 108px;
    header {
      height: 60px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 1rem;

      .info {
        display: flex;
        align-items: center;
        .logo {
          width: 32px;
          height: 32px;
        }
        img {
          width: 100%;
          height: 100%;
        }

        .title {
          padding: 0 4px;
          font-size: 20px;
        }

        .version {
          height: 20px;
          img {
            width: unset;
            height: 100%;
          }
        }
      }

      .actions {
        display: flex;
        align-items: center;

        .n-button {
          padding: 0 8px;
          margin-left: 4px;
        }
      }
    }

    .toolbar {
      width: 100%;
      height: 48px;
      display: flex;
      justify-content: center;
      align-items: center;
      border-top: solid 1px rgba(0, 0, 0, 0.05);
      border-bottom: solid 1px rgba(0, 0, 0, 0.05);
      box-sizing: border-box;
    }
  }

  .content-container {
    position: absolute;
    left: 0;
    right: 0;
    top: 108px;
    bottom: 0;
    overflow: auto;

    .layout {
      display: grid;
      grid-template-rows:
        auto
        1fr;

      &.page {
        grid-template-columns:
          [full-start] minmax(100px, 1fr)
          [content-start] minmax(400px, 800px)
          [content-end] minmax(100px, 1fr)
          [full-end];
      }

      &.full {
        grid-template-columns:
          [full-start] 100px
          [content-start] 1fr
          [content-end] 100px
          [full-end];
      }

      &-full {
        grid-column: full;
      }

      &-content {
        grid-column: content;
      }

      &-right {
        grid-column: content-end / full-end;
        grid-row: 1;

        .sticky-top {
          position: sticky;
          top: 0;
        }
        .o-doc-toc {
          position: absolute;
          right: 20px;
        }
      }
    }
  }
}

.n-drawer {
  .action {
    margin-bottom: 14px;
  }

  h3 {
    margin: 0;
  }

  .n-divider {
    margin: 1rem 0;
  }
}

*:has(.is-dragging) {
  background: transparent !important;
}

::-webkit-scrollbar {
  width: 6px;
  background-color: var(--yii-bg-color);
}

::-webkit-scrollbar-thumb {
  background-color: var(--yii-caption-color);
  width: 4px;
  border-radius: 3px;
}
</style>

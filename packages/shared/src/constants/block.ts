/**
 * Blocks
 */
import { BrandColor } from './brand-color'

export const BasicBlocks: BlockOption[] = [
  {
    label: 'editor.paragraph',
    value: 'paragraph',
    icon: 'title', // title, format_paragraph, local_parking
    color: '',
    style: true,
    group: 'label.basic',
  },
  {
    label: 'editor.heading1',
    value: 'heading',
    keywords: 'h1',
    tips: '#',
    icon: 'format_h1',
    color: BrandColor.blue,
    style: true,
    options: { level: 1 },
  },
  {
    label: 'editor.heading2',
    value: 'heading',
    keywords: 'h2',
    tips: '##',
    icon: 'format_h2',
    color: BrandColor.blue,
    style: true,
    options: { level: 2 },
  },
  {
    label: 'editor.heading3',
    value: 'heading',
    keywords: 'h3',
    tips: '###',
    icon: 'format_h3',
    color: BrandColor.blue,
    style: true,
    options: { level: 3 },
  },
  {
    label: 'editor.taskList',
    value: 'taskList',
    keywords: 'task',
    tips: '[]',
    icon: 'check_box',
    color: BrandColor.indigo,
    style: true,
  },
  {
    label: 'editor.bulletList',
    value: 'bulletList',
    keywords: 'bullet',
    tips: '-',
    icon: 'format_list_bulleted',
    color: BrandColor.indigo,
    style: true,
  },
  {
    label: 'editor.orderedList',
    value: 'orderedList',
    keywords: 'ordered',
    tips: '1.',
    icon: 'format_list_numbered',
    color: BrandColor.indigo,
    style: true,
  },
  {
    label: 'editor.blockquote',
    value: 'blockquote',
    keywords: 'quote',
    tips: '"',
    icon: 'format_quote_open',
    color: BrandColor.brown,
    style: true,
  },
  {
    label: 'editor.details',
    value: 'details',
    keywords: 'details',
    tips: 'details',
    icon: 'details_arrow',
    color: BrandColor.blueGrey,
    style: true,
  },
  {
    label: 'editor.toggleList',
    value: 'toggleBlock',
    turnIntoValue: 'toggleBlockSet',
    keywords: 'toggle, list',
    tips: '>',
    icon: 'toggle_list',
    color: BrandColor.indigo,
    style: true,
    options: { level: 0 },
  },
  {
    label: 'editor.codeBlock',
    value: 'codeBlock',
    keywords: 'code',
    tips: '```',
    icon: 'code_braces',
    color: BrandColor.lightBlue,
    style: true,
  },
  {
    label: 'editor.horizontal',
    value: 'horizontalRule',
    tips: '---',
    icon: 'horizontal_rule',
    color: BrandColor.blue,
  },
  {
    label: 'editor.callout',
    value: 'callout',
    color: BrandColor.deepOrange,
    icon: 'card_text',
    style: false,
  },
  {
    label: 'editor.emoji',
    value: 'emoji',
    keywords: 'emoji',
    tips: ':',
    icon: 'emoji_emotions',
    color: BrandColor.blue,
  },
]

export const StyleBlocks: BlockOption[] = BasicBlocks.filter((e) => e.style)

export const CommonBlocks: BlockOption[] = [
  {
    label: 'editor.aiBlock',
    value: 'aiBlock',
    icon: 'auto_awesome',
    color: BrandColor.purple,
    tips: 'ai',
    group: 'label.ai',
  },
  {
    label: 'editor.callout',
    value: 'callout',
    icon: 'card_text',
    color: BrandColor.deepOrange,
    tips: 'callout',
    group: 'label.common',
  },
  {
    label: 'editor.table',
    value: 'table',
    icon: 'window',
    tips: 'table',
    color: BrandColor.cyan,
  },
  {
    label: 'editor.codeBlock',
    value: 'codeBlock',
    icon: 'code_braces',
    tips: 'code',
    color: BrandColor.blue,
  },
  {
    label: 'editor.taskList',
    value: 'taskList',
    icon: 'check_box',
    tips: 'task',
    color: BrandColor.indigo,
  },
  {
    label: 'diagram.name',
    value: 'diagram',
    icon: 'mermaid',
    color: BrandColor.purple,
    tips: 'diagram',
    keywords: 'code, diagram, mermaid',
  },
  {
    label: 'label.image',
    value: 'image',
    icon: 'image',
    color: BrandColor.amber,
    tips: 'image',
    group: 'label.media',
  },
  {
    label: 'label.video',
    value: 'video',
    icon: 'videocam',
    tips: 'video',
    color: BrandColor.purple,
  },
  {
    label: 'label.audio',
    value: 'audio',
    icon: 'graphic_eq',
    tips: 'audio',
    color: BrandColor.teal,
  },
  {
    label: 'label.model3d',
    value: 'modelViewer',
    icon: '3d_rotation',
    tips: 'model',
    color: BrandColor.purple,
  },
  {
    label: 'label.embed',
    value: 'embed',
    icon: 'embed',
    tips: 'embed',
    color: BrandColor.brown,
  },
]

export const AdvancedBlocks: BlockOption[] = [
  {
    label: 'editor.inlineMath',
    value: 'inlineMath',
    icon: 'function',
    color: BrandColor.blue,
    tips: 'math',
    keywords: 'inline, math, equation',
    group: 'label.advanced',
  },
  {
    label: 'editor.blockMath',
    value: 'blockMath',
    icon: 'functions',
    color: BrandColor.indigo,
    tips: 'math',
    keywords: 'block, math, equation',
  },
  {
    label: 'editor.multiColumn',
    value: 'multiColumn',
    icon: 'view_column',
    color: BrandColor.amber,
    tips: 'column',
    keywords: 'column,columns',
  },
  {
    label: 'editor.toggleHeading1',
    value: 'toggleBlock',
    turnIntoValue: 'toggleBlockSet',
    keywords: 'h1',
    tips: '# >',
    icon: 'format_toggle_h1',
    color: BrandColor.blue,
    style: true,
    options: { level: 1 },
    subGroup: 'label.advanced',
  },
  {
    label: 'editor.toggleHeading2',
    value: 'toggleBlock',
    turnIntoValue: 'toggleBlockSet',
    keywords: 'h2',
    tips: '## >',
    icon: 'format_toggle_h2',
    color: BrandColor.blue,
    style: true,
    options: { level: 2 },
  },
  {
    label: 'editor.toggleHeading3',
    value: 'toggleBlock',
    turnIntoValue: 'toggleBlockSet',
    keywords: 'h3',
    tips: '### >',
    icon: 'format_toggle_h3',
    color: BrandColor.blue,
    style: true,
    options: { level: 3 },
  },
  {
    label: 'editor.encryptedBlock',
    value: 'encryptedBlock',
    keywords: 'encryption, password, key',
    tips: 'encrypt',
    icon: 'lock',
    color: BrandColor.deepOrange,
  },
  {
    label: 'editor.database',
    value: 'databaseBlock',
    keywords: 'database',
    tips: 'database',
    icon: 'cards',
    color: BrandColor.cyan,
  },
]

export const AdvancedStyleBlocks: BlockOption[] = AdvancedBlocks.filter(
  (e) => e.style
)

export const AllStyleBlocks: BlockOption[] = [
  ...StyleBlocks,
  ...AdvancedStyleBlocks,
]

export const Blocks: BlockOption[] = [
  ...BasicBlocks,
  ...CommonBlocks,
  ...AdvancedBlocks,
]

export const BlockMenus: BlockOption[] = [
  {
    label: 'editor.duplicate',
    value: 'duplicate',
    icon: 'content_copy',
    color: BrandColor.blue,
    tips: 'Mod+D',
    group: 'label.common',
    filter: 'common',
  },
  {
    label: 'label.copy',
    value: 'copy',
    icon: 'copy_all',
    tips: 'Mod+C',
    color: BrandColor.indigo,
    filter: 'common',
  },
  {
    label: 'label.cut',
    value: 'delete',
    icon: 'cut',
    tips: 'Mod+X',
    color: BrandColor.orange,
    filter: 'common',
  },
  {
    label: 'label.replace',
    value: 'replace',
    icon: 'cached',
    tips: 'Mod+R',
    color: BrandColor.blue,
    filter: 'audio,image,video,modelViewer,embed',
  },
  {
    label: 'label.color',
    value: 'color',
    icon: 'palette',
    color: BrandColor.purple,
    filter: 'style',
    component: 'OTextColorBoard',
  },
  {
    label: 'label.color',
    value: 'callout_color',
    icon: 'palette',
    color: BrandColor.purple,
    filter: 'callout',
    component: 'OCalloutColorBoard',
  },
  {
    label: 'label.icon',
    value: 'callout_emoji',
    icon: 'emotion',
    color: BrandColor.orange,
    filter: 'callout',
    component: 'OEmojiSelect',
  },
  {
    label: 'editor.untoggleHeading',
    value: 'toggleBlockUnset',
    icon: 'list',
    color: BrandColor.blueGrey,
    filter: 'toggleHead',
  },
  {
    label: 'label.encrypted.changePassword',
    value: 'encrypted_password',
    icon: 'password',
    color: BrandColor.orange,
    filter: 'encryptedBlock',
  },
]

export const AskAiBlocks: BlockOption[] = [
  {
    label: 'ai.improveWriting',
    value: 'improveWriting',
    icon: 'title',
    color: BrandColor.purple,
    group: 'label.suggested',
    options: {
      prompt: 'Improve writing of the following content: [CONTENT]',
    },
    tips: 'improve',
  },
  {
    label: 'ai.fixSpellingGrammar',
    value: 'fixSpellingGrammar',
    icon: 'spellcheck',
    color: BrandColor.purple,
    options: {
      prompt: 'Fix spelling and grammar of the following content: [CONTENT]',
    },
    tips: 'fix',
  },
  {
    label: 'ai.enrichWithEmoji',
    value: 'enrichWithEmoji',
    icon: 'emoji_emotions',
    color: BrandColor.purple,
    options: {
      prompt: 'Enrich the following content with Emoji: [CONTENT]',
    },
    tips: 'emoji',
  },
  {
    label: 'ai.translate',
    value: 'translate',
    icon: 'translate',
    color: BrandColor.purple,
    options: {
      prompt: 'Translate the following content to [LANGUAGE]: [CONTENT]',
    },
    children: [
      {
        label: 'language.english',
        value: 'English',
        icon: 'language',
      },
      {
        label: 'language.chineseSimplified',
        value: 'Simplified Chinese',
        icon: 'language',
      },
      {
        label: 'language.chineseTraditional',
        value: 'Traditional Chinese',
        icon: 'language',
      },
      {
        label: 'language.german',
        value: 'German',
        icon: 'language',
      },
      {
        label: 'language.french',
        value: 'French',
        icon: 'language',
      },
      {
        label: 'language.japanese',
        value: 'Japanese',
        icon: 'language',
      },
      {
        label: 'language.korean',
        value: 'Korean',
        icon: 'language',
      },
      {
        label: 'language.portuguese',
        value: 'Portuguese',
        icon: 'language',
      },
      {
        label: 'language.spanish',
        value: 'Spanish',
        icon: 'language',
      },
      {
        label: 'language.russian',
        value: 'Russian',
        icon: 'language',
      },
      {
        label: 'language.italian',
        value: 'Italian',
        icon: 'language',
      },
      {
        label: 'language.vietnamese',
        value: 'Vietnamese',
        icon: 'language',
      },
      {
        label: 'language.polish',
        value: 'Polish',
        icon: 'language',
      },
      {
        label: 'language.indonesian',
        value: 'Indonesian',
        icon: 'language',
      },
    ] as BlockOption[],
  },
  {
    label: 'ai.makeLonger',
    value: 'makeLonger',
    icon: 'subject',
    color: BrandColor.purple,
    options: {
      prompt: 'Make following content longer: [CONTENT]',
    },
    group: 'label.edit',
    tips: 'long',
  },
  {
    label: 'ai.makeShorter',
    value: 'makeShorter',
    icon: 'short_text',
    color: BrandColor.purple,
    options: {
      prompt: 'Make following content shorter: [CONTENT]',
    },
    tips: 'short',
  },
  {
    label: 'ai.changeTone',
    value: 'changeTone',
    icon: 'invert_colors',
    color: BrandColor.purple,
    options: {
      prompt: 'Change tone of the following content to [TONE]: [CONTENT]',
    },
    children: [
      {
        label: 'ai.tone.formal',
        value: 'Formal',
        icon: 'invert_colors',
      },
      {
        label: 'ai.tone.casual',
        value: 'Casual',
        icon: 'invert_colors',
      },
      {
        label: 'ai.tone.friendly',
        value: 'Friendly',
        icon: 'invert_colors',
      },
      {
        label: 'ai.tone.enthusiastic',
        value: 'Enthusiastic',
        icon: 'invert_colors',
      },
      {
        label: 'ai.tone.authoritative',
        value: 'Authoritative',
        icon: 'invert_colors',
      },
      {
        label: 'ai.tone.humorous',
        value: 'Humorous',
        icon: 'invert_colors',
      },
      {
        label: 'ai.tone.inspirational',
        value: 'Inspirational',
        icon: 'invert_colors',
      },
      {
        label: 'ai.tone.empathetic',
        value: 'Empathetic',
        icon: 'invert_colors',
      },
      {
        label: 'ai.tone.mysterious',
        value: 'Mysterious',
        icon: 'invert_colors',
      },
    ] as BlockOption[],
  },
  // {
  //   label: 'ai.write',
  //   value: 'write',
  //   icon: 'format_list_numbered',
  //   color: Color.purple,
  //   options: {
  //     prompt: 'Improve writing of the following content: [CONTENT]',
  //   },
  //   tips: 'write',
  //   group: 'label.write',
  // },
  {
    label: 'ai.explain',
    value: 'explain',
    icon: 'format_quote_open',
    color: BrandColor.purple,
    options: {
      prompt: 'Improve writing of the following content: [CONTENT]',
    },
    tips: 'explain',
    group: 'label.think',
  },
]

export const AiBlocks: BlockOption[] = [
  {
    label: 'ai.summarize',
    value: 'summarize',
    icon: 'notes',
    color: BrandColor.purple,
    options: {
      prompt: 'Summarize the following content: [CONTENT]',
    },
    group: 'label.suggested',
  },
  {
    label: 'ai.continuation',
    value: 'continuation',
    icon: 'edit_note',
    color: BrandColor.purple,
    options: {
      prompt: 'Continue writing with the content: [CONTENT]',
    },
  },
]

export const DefaultBlockMenuOptions: Record<string, boolean> =
  Object.fromEntries(
    [...BasicBlocks, ...AdvancedStyleBlocks, ...CommonBlocks].map((block) => [
      block.value,
      true,
    ])
  )

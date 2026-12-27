// ---------------------------------------------------------
// Tiptap extensions imports
// ---------------------------------------------------------
import type { AnyExtension } from '@tiptap/core'
import { Focus, type FocusOptions } from '@tiptap/extensions'
import {
  Details,
  DetailsContent,
  DetailsSummary,
} from '@tiptap/extension-details'
import {
  TaskItem,
  TaskList,
  type TaskItemOptions,
  type TaskListOptions,
} from '@tiptap/extension-list'
import {
  BlockMath,
  InlineMath,
  type BlockMathOptions,
  type InlineMathOptions,
} from '@tiptap/extension-mathematics'
import {
  Table,
  TableRow,
  TableCell,
  TableHeader,
} from '@tiptap/extension-table'
import {
  BackgroundColor,
  Color,
  FontFamily,
  TextStyle,
  type BackgroundColorOptions,
  type ColorOptions,
  type FontFamilyOptions,
  type TextStyleOptions,
} from '@tiptap/extension-text-style'
import { Markdown, type MarkdownExtensionOptions } from '@tiptap/markdown'
import Collaboration, {
  type CollaborationOptions,
} from '@tiptap/extension-collaboration'
import CollaborationCaret, {
  type CollaborationCaretOptions,
} from '@tiptap/extension-collaboration-caret'
import FindAndReplace, {
  type FindAndReplaceOptions,
} from '@tiptap/extension-find-and-replace'
import Highlight, { type HighlightOptions } from '@tiptap/extension-highlight'
import { type HorizontalRuleOptions } from '@tiptap/extension-horizontal-rule'
import Image, { type ImageOptions } from '@tiptap/extension-image'
import Link, { type LinkOptions } from '@tiptap/extension-link'
import Mention, { type MentionOptions } from '@tiptap/extension-mention'
import Subscript, {
  type SubscriptExtensionOptions,
} from '@tiptap/extension-subscript'
import Superscript, {
  type SuperscriptExtensionOptions,
} from '@tiptap/extension-superscript'
import TextAlign, { type TextAlignOptions } from '@tiptap/extension-text-align'
import Typography, {
  type TypographyOptions,
} from '@tiptap/extension-typography'
import Underline, { type UnderlineOptions } from '@tiptap/extension-underline'
import UniqueID, { type UniqueIDOptions } from '@tiptap/extension-unique-id'

// ---------------------------------------------------------
// YiiEditor extension imports
// ---------------------------------------------------------
// Extension lib
import {
  CollapsibleHeading,
  type CollapsibleHeadingOptions,
} from '@yiitap/extension-collapsible-heading'
import OColorHighlighter from '@yiitap/extension-color-highlighter'
import OContentGuard from '@yiitap/extension-content-guard'
import {
  DatabaseBlock,
  type DatabaseBlockOptions,
} from '@yiitap/extension-database'
import OInlinePlaceholder from '@yiitap/extension-inline-placeholder'
import {
  Column,
  ColumnContainer,
  MultiColumn,
  ColumnDropCursor,
} from '@yiitap/extension-multi-column'
import type {
  MultiColumnOptions,
  ColumnDropCursorOptions,
} from '@yiitap/extension-multi-column'
import OPlaceholder from '@yiitap/extension-placeholder'
import OSelectionDecoration from '@yiitap/extension-selection-decoration'
import OShortcut, { type ShortcutOptions } from '@yiitap/extension-shortcut'
import OTable from '@yiitap/extension-table'
import OTaskItem from '@yiitap/extension-task-item'
import {
  ToggleBlock,
  ToggleBody,
  ToggleHead,
  type ToggleBlockOptions,
} from '@yiitap/extension-toggle-block'
import OUploadManager, {
  type UploadManagerOptions,
} from '@yiitap/extension-upload-manager'

import OCharCommand from '@yiitap/extension-char-command'
import {
  ColonCommand as OColonCommand,
  SlashCommand as OSlashCommand,
  SlashZhCommand as OSlashZhCommand,
} from '@yiitap/extension-char-command'

// Extension local
import {
  createSlashSuggestion,
  ColonSuggestion,
  EmojiSuggestion,
} from './char-command'
import OAiBlock, { type AiBlockOptions } from './ai-block'
import OAudio, { type AudioOptions } from './audio'
import OBlockMath from './block-math'
import OBlockquote, { type OBlockquoteOptions } from './blockquote'
import OCallout, { type CalloutOptions } from './callout'
import OCodeBlock, { type OCodeBlockOptions } from './code-block'
import ODetails, { type ODetailsOptions } from './details'
import OEmbed from './embed'
import {
  OEncryptedBlock,
  OEncryptionMeta,
  type EncryptedBlockOptions,
  type EncryptionMetaOptions,
} from './encrypted/encrypted-block'
import OHorizontalRule from './horizontal-rule'
import OImage from './image'
import OLink from './link'
import OModelViewer from './model-viewer'
import OTableCell from './table-cell'
import OTableHeader from './table-header'
import OTableWrapper from './table-wrapper'
import OVideo from './video'

// ---------------------------------------------------------
// Extensions
// ---------------------------------------------------------
/**
 * Default extensions enabled via StarterKit
 */
export const DefaultExtensionNames = [
  'BackgroundColor',
  'Color',
  'Focus',
  'FontFamily',
  'Highlight',
  'Subscript',
  'Superscript',
  'TaskItem',
  'TaskList',
  'TextAlign',
  'TextStyle',
  'Typography',
  'UniqueID',

  'OBlockquote',
  'OCallout',
  'OCodeBlock',
  'OContentGuard',
  'OHorizontalRule',
  'OLink',
  'OSelectionDecoration',
  'OSlash',
  'OSlashZh',
  'OTable',
]

export const EncryptionExtensionNames = [
  'OEncryptionMeta',
  'OEncryptedBlock',
  'OEncryptedText',
]

// --------------------------------------------------------------------------------
// Exposed Extension List
// --------------------------------------------------------------------------------
export {
  // Tiptap
  BackgroundColor,
  BlockMath,
  Collaboration,
  CollaborationCaret,
  Color,
  Details,
  DetailsContent,
  DetailsSummary,
  FindAndReplace,
  Focus,
  FontFamily,
  Highlight,
  Image,
  InlineMath,
  Link,
  Markdown,
  Mention,
  Subscript,
  Superscript,
  Table,
  TableHeader,
  TableCell,
  TableRow,
  TaskItem,
  TaskList,
  TextAlign,
  TextStyle,
  Typography,
  Underline,
  UniqueID,

  // Yiitap
  OAiBlock,
  OAudio,
  OBlockMath,
  OBlockquote,
  OCallout,
  OCharCommand,
  OCodeBlock,
  OColonCommand,
  OColorHighlighter,
  OContentGuard,
  ODetails,
  OEmbed,
  OEncryptedBlock,
  OEncryptionMeta,
  OHorizontalRule,
  OImage,
  OInlinePlaceholder,
  OLink,
  OModelViewer,
  OPlaceholder,
  OSelectionDecoration,
  OShortcut,
  OSlashCommand,
  OSlashZhCommand,
  OTable,
  OTableCell,
  OTableHeader,
  OTableWrapper,
  OTaskItem,
  OVideo,
  OUploadManager,

  // Column
  Column,
  ColumnContainer,
  MultiColumn,
  ColumnDropCursor,

  // Database
  DatabaseBlock,

  // Suggestions
  createSlashSuggestion,
  ColonSuggestion,
  EmojiSuggestion,

  // Toggle
  ToggleBlock,
  ToggleBody,
  ToggleHead,
  CollapsibleHeading,
}

export type {
  // Tiptap
  AnyExtension,
  BackgroundColorOptions,
  BlockMathOptions,
  CollaborationOptions,
  CollaborationCaretOptions,
  ColorOptions,
  FindAndReplaceOptions,
  FocusOptions,
  FontFamilyOptions,
  HighlightOptions,
  HorizontalRuleOptions,
  ImageOptions,
  InlineMathOptions,
  LinkOptions,
  MarkdownExtensionOptions,
  MentionOptions,
  SubscriptExtensionOptions,
  SuperscriptExtensionOptions,
  TaskItemOptions,
  TaskListOptions,
  TextAlignOptions,
  TextStyleOptions,
  TypographyOptions,
  UnderlineOptions,
  UniqueIDOptions,

  // Yiitap
  AiBlockOptions,
  AudioOptions,
  CalloutOptions,
  DatabaseBlockOptions,
  EncryptedBlockOptions,
  EncryptionMetaOptions,
  OBlockquoteOptions,
  OCodeBlockOptions,
  ODetailsOptions,
  ColumnDropCursorOptions,
  MultiColumnOptions,
  ShortcutOptions,
  ToggleBlockOptions,
  CollapsibleHeadingOptions,
  UploadManagerOptions,
}

import { Fragment } from 'react'
import { ODivider } from '../../ui/ODivider'
import { OIcon } from '../../ui/OIcon'
import { OList } from '../../ui/OList'
import { OListItem } from '../../ui/OListItem'
import { OMenubarBtn } from '../OMenubarBtn'
import useI18n from '../../../hooks/useI18n'
import useEditorRefresh from '../../../hooks/useEditorRefresh'
import { isExtensionInstalled, cx } from '../../../utils'
import {
  DefaultBlockMenuOptions,
  BasicBlocks,
  CommonBlocks,
  AdvancedStyleBlocks,
} from '../../../constants/block'
import {
  EmptyAiBlock,
  EmptyAudio,
  EmptyBlockquote,
  EmptyCallout,
  EmptyCodeblock,
  EmptyDetails,
  EmptyDiagram,
  EmptyEmoji,
  EmptyEmbed,
  EmptyImage,
  EmptyListItem,
  EmptyModelViewer,
  EmptyParagraph,
  EmptyTable,
  EmptyTaskItem,
  EmptyVideo,
  buildEmptyToggleBlock,
} from '../../../constants/empty-block'
import './AddNodeView.scss'

export interface AddNodeViewProps {
  editor?: any
  node?: any
  decorations?: any[]
  selected?: boolean
  extension?: any
  getPos?: () => number
  pos?: number
  updateAttributes?: (...args: any[]) => void
  deleteNode?: () => void
  view?: any
  innerDecorations?: any[]
  HTMLAttributes?: Record<string, any>
  addMenuOptions?: Record<string, boolean> | null
  onAction?: (item: Indexable) => void
  className?: string
  [key: string]: any
}

export function AddNodeView(props: AddNodeViewProps) {
  const { editor, node, getPos, addMenuOptions, onAction, className } = props
  const { tr } = useI18n()
  // `isExtensionInstalled` reads editor.extensionManager
  useEditorRefresh(editor)

  const view = 'main'

  const options = addMenuOptions || DefaultBlockMenuOptions
  const basicBlocks = [...BasicBlocks, ...AdvancedStyleBlocks].filter(
    (item) =>
      editor &&
      isExtensionInstalled(editor, item.value) &&
      options[item.value]
  )
  const commonBlocks = CommonBlocks.filter(
    (item) =>
      editor &&
      isExtensionInstalled(editor, item.value) &&
      options[item.value]
  )

  function getPosValue() {
    return typeof getPos === 'function' ? getPos() : 0
  }

  const isEmpty = node?.content?.size === 0
  const newPos = isEmpty
    ? getPosValue()
    : getPosValue() + (node?.nodeSize ?? 0)

  function onClick(item: Indexable) {
    console.log('click', item)
    let content: any = null
    switch (item.value) {
      case 'aiBlock':
        content = EmptyAiBlock
        break
      case 'audio':
        content = EmptyAudio
        break
      case 'blockquote':
        content = EmptyBlockquote
        break
      case 'callout':
        content = EmptyCallout
        break
      case 'codeBlock':
        content = EmptyCodeblock
        break
      case 'details':
        content = EmptyDetails
        break
      case 'diagram':
        content = EmptyDiagram
        break
      case 'emoji':
        content = EmptyEmoji
        break
      case 'embed':
        content = EmptyEmbed
        break
      case 'heading':
        content = {
          attrs: item.options,
        }
        break
      case 'horizontalRule':
        content = {}
        break
      case 'paragraph':
        content = {
          type: 'paragraph',
          content: [],
        }
        break
      case 'bulletList':
      case 'orderedList':
        content = {
          content: EmptyListItem,
        }
        break
      case 'taskList':
        content = {
          content: EmptyTaskItem,
        }
        break
      case 'table':
        content = EmptyTable
        break
      case 'image':
        content = EmptyImage
        break
      case 'modelViewer':
        content = EmptyModelViewer
        break
      case 'toggleBlock':
        content = buildEmptyToggleBlock(item.options?.level)
        break
      case 'video':
        content = EmptyVideo
        break
      default:
        break
    }

    // Add new node
    if (content) {
      content.type = content.type || item.value
      const insertPos = isEmpty ? newPos + 1 : newPos
      const focusPosition =
        item.value === 'emoji' ? insertPos + 2 : insertPos + 1

      requestAnimationFrame(() => {
        editor
          ?.chain()
          .insertContentAt(insertPos, content)
          .focus(focusPosition)
          .scrollIntoView()
          .run()
      })
    }
    onAction?.(item)
  }

  return (
    <section className={cx('o-add-node-view', className)}>
      {view === 'main' ? (
        <section className="view-main">
          <section>
            <div className="group o-tips">{tr('label.basic')}</div>
            <section className="panel">
              {basicBlocks.map((item, index) => (
                <OMenubarBtn
                  key={index}
                  icon={item.icon}
                  tooltip={tr(item.label)}
                  onClick={() => onClick(item)}
                />
              ))}
            </section>
          </section>
          <ODivider />
          <OList hoverable clickable>
            {commonBlocks.length ? (
              commonBlocks.map((item, index) => (
                <Fragment key={index}>
                  {item.group ? (
                    <>
                      {index > 0 && <ODivider />}
                      <div className="group o-tips">{tr(item.group)}</div>
                    </>
                  ) : null}
                  <OListItem
                    className="item"
                    onClick={() => onClick(item)}
                    prefix={<OIcon name={item.icon} color={item.color} />}
                  >
                    {tr(item.label)}
                  </OListItem>
                </Fragment>
              ))
            ) : (
              <div className="item o-tips">No result</div>
            )}
          </OList>
        </section>
      ) : null}
    </section>
  )
}

AddNodeView.displayName = 'AddNodeView'

export default AddNodeView

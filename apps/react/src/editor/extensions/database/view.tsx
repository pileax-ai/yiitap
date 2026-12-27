import { useEffect, useState } from 'react'
import { NodeViewWrapper, type ReactNodeViewProps } from '@tiptap/react'
import {
  OBlockPlaceholder,
  OBlockPopover,
  OIcon,
  OList,
  OListItem,
  cx,
} from '@yiitap/react'
import './view.scss'

export function View(props: ReactNodeViewProps) {
  const { editor, node } = props
  const [showPopover, setShowPopover] = useState(false)
  const [toolbarShown] = useState(false)

  const databaseId = node.attrs.databaseId
  const viewId = node.attrs.viewId
  const isEmpty = !databaseId || !viewId

  function onClick() {
    if (!databaseId) {
      setShowPopover(true)
    }
  }

  useEffect(() => {
    setShowPopover(isEmpty)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <NodeViewWrapper
      className={cx('o-node-view', 'o-database-block-view has-toolbar', {
        'show-toolbar': toolbarShown,
        readonly: !editor?.isEditable,
        init: isEmpty,
      })}
      data-id={node.attrs.id}
      as="div"
      onClick={onClick}
    >
      <OBlockPopover
        show={showPopover}
        onShowChange={setShowPopover}
        placement="bottom-end"
        trigger={
          isEmpty ? (
            <OBlockPlaceholder icon="cards" placeholder="Empty" />
          ) : (
            <div className="database-block-container">Database Container</div>
          )
        }
        popoverContent={
          <OList className="o-block-menu">
            <OListItem className="item" prefix={<OIcon name="add" />}>
              New empty data source
            </OListItem>
            <OListItem className="item" prefix={<OIcon name="cards" />}>
              Existing data source
            </OListItem>
          </OList>
        }
      />
    </NodeViewWrapper>
  )
}

View.displayName = 'ODatabaseBlockView'

export default View

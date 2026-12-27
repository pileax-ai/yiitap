import { type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cx } from '@yiitap/shared'
import { OBtn } from './OBtn'
import './ODialog.scss'

export interface ODialogProps {
  show: boolean
  icon?: string
  title?: ReactNode
  dialogClass?: string
  fullscreen?: boolean
  /** Dialog body (default slot) */
  children?: ReactNode
  /** Footer (footer slot) */
  footer?: ReactNode
  className?: string
  onShowChange?: (show: boolean) => void
  onClose?: () => void
}

export function ODialog({
  show,
  title,
  dialogClass,
  fullscreen = false,
  children,
  footer,
  className,
  onShowChange,
  onClose,
}: ODialogProps) {
  if (!show) return null

  const close = () => {
    onShowChange?.(false)
    onClose?.()
  }

  return createPortal(
    <div
      className={cx('dialog-overlay o-dialog', dialogClass, className)}
      onClick={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      <div className={cx('dialog-box', { fullscreen })}>
        <div className="dialog-header">
          {title}
          <OBtn icon="close" className="close" onClick={close} />
        </div>
        <div className="dialog-body">{children}</div>
        <div className="dialog-footer">{footer}</div>
      </div>
    </div>,
    document.body
  )
}

ODialog.displayName = 'ODialog'

export default ODialog

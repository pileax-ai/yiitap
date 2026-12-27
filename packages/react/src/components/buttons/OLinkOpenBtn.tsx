import useI18n from '../../hooks/useI18n'
import { OMenubarBtn } from '../common/OMenubarBtn'
import './OLinkOpenBtn.scss'

export interface OLinkOpenBtnProps {
  editor?: any
  className?: string
}

export function OLinkOpenBtn({ editor, className }: OLinkOpenBtnProps) {
  const { tr } = useI18n()

  function onClick() {
    const link = editor?.getAttributes('link')
    if (link?.href) {
      window.open(link.href, 'target')
    }
  }

  return (
    <OMenubarBtn
      className={className}
      icon="open_in_new"
      tooltip={tr('link.open')}
      contentClass="o-link-open-btn"
      onClick={onClick}
    />
  )
}

OLinkOpenBtn.displayName = 'OLinkOpenBtn'

export default OLinkOpenBtn

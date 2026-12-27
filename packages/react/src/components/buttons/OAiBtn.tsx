import { BrandColor } from '../../constants'
import useI18n from '../../hooks/useI18n'
import { OCommonBtn } from '../common/OCommonBtn'
import './OAiBtn.scss'

export interface OAiBtnProps {
  name?: string
  editor?: any
  className?: string
  onClick?: (event?: any) => void
}

export function OAiBtn({ className, onClick }: OAiBtnProps) {
  const { tr } = useI18n()

  return (
    <OCommonBtn
      className={className}
      contentClass="o-ai-btn"
      icon="auto_awesome"
      color={BrandColor.purple}
      tooltip={tr('ai.askAi')}
      onClick={onClick}
    />
  )
}

OAiBtn.displayName = 'OAiBtn'

export default OAiBtn

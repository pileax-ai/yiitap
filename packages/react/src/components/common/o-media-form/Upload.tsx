import {
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from 'react'
import { OIcon } from '../../ui/OIcon'
import useI18n from '../../../hooks/useI18n'
import { cx } from '../../../utils'
import './Upload.scss'

export interface OMediaFormUploadProps {
  val?: string
  type?: string
  className?: string
  onUpload?: (file: File, type: string) => Promise<string>
  onInput?: (url: string, file?: File) => void
}

export function Upload({
  val = '',
  type = '',
  className,
  onUpload,
  onInput,
}: OMediaFormUploadProps) {
  const { tr } = useI18n()
  const fileInput = useRef<HTMLInputElement | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const accept = (() => {
    switch (type) {
      case 'image':
        return 'image/*,.jpg,.jpeg,.png,.gif,.webp,.svg'
      case 'model':
        return '.glb,.gltf'
      case 'video':
        return 'video/*,.mp4,.webm,.ogg'
      default:
        return '*'
    }
  })()

  const triggerInput = () => {
    fileInput.current?.click()
  }

  const onDragOver = () => {
    setIsDragging(true)
  }

  const onDragLeave = () => {
    setIsDragging(false)
  }

  const onDrop = (e: DragEvent<HTMLElement>) => {
    setIsDragging(false)
    const files = e.dataTransfer?.files
    if (files && files.length > 0) {
      const file = files[0]
      if (file) processFile(file)
    }
  }

  const onInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const target = e.target as HTMLInputElement
    if (target.files && target.files.length > 0) {
      const file = target.files[0]
      if (file) processFile(file)
    }
  }

  const processFile = (file: File) => {
    setError(null)
    setSelectedFile(file)

    if (type === 'embed') {
      onInput?.('', file)
      return
    }

    if (onUpload) {
      onUpload(file, type)
        .then((url) => {
          onInput?.(url)
        })
        .catch((err) => {
          setError(`${tr('label.uploader.failed')}: ${err}`)
        })
        .finally(() => {
          setSelectedFile(null)
        })
    } else {
      setSelectedFile(null)
      setError(tr('label.uploader.notConfigured'))
    }
  }

  return (
    <section className={cx('o-media-upload', className)}>
      <section
        className={cx('upload-area', { dragging: isDragging })}
        onDragOver={(e) => {
          e.preventDefault()
          onDragOver()
        }}
        onDragLeave={(e) => {
          e.preventDefault()
          onDragLeave()
        }}
        onDrop={(e) => {
          e.preventDefault()
          onDrop(e)
        }}
        onClick={() => triggerInput()}
      >
        {selectedFile ? (
          <div className="tips">
            <div className="o-loading"></div>
            <div>
              {tr('label.uploader.uploading')}:{' '}
              <strong>{selectedFile?.name}</strong>
            </div>
          </div>
        ) : (
          <div className="tips">
            <OIcon name="cloud_upload" />
            <div>{tr('label.uploader.tips')}</div>
          </div>
        )}

        <input
          ref={fileInput}
          type="file"
          accept={accept}
          onChange={onInputChange}
        />
      </section>
      {error && <footer className="actions o-text-error">{error}</footer>}
    </section>
  )
}

Upload.displayName = 'Upload'

export default Upload

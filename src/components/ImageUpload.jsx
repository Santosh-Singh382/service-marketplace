// ImageUpload — profile/business image picker with preview, upload progress and
// old-image cleanup. Uploads through Cloudinary (via the Express upload API)
// and reports the new URL back via `onChange`.

import { useRef, useState } from 'react'
import { ImagePlus, Loader2, Trash2, UploadCloud } from 'lucide-react'
import toast from 'react-hot-toast'
import useUpload from '../hooks/useUpload'
import { buildImagePath, deleteFile } from '../services/uploadService'
import Button from './common/Button'
import { cn } from '../utils'

const ImageUpload = ({
  value = '',
  onChange,
  uid,
  folder = 'images',
  label = 'Image',
  accept = 'image/*',
  maxSizeMB = 4,
  className = '',
}) => {
  const inputRef = useRef(null)
  const [preview, setPreview] = useState(value || '')
  const { uploadFile, uploading, progress } = useUpload()

  const handleFile = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Please choose an image file.')
      return
    }
    if (file.size > maxSizeMB * 1024 * 1024) {
      toast.error(`Image must be smaller than ${maxSizeMB}MB.`)
      return
    }

    const objectUrl = URL.createObjectURL(file)
    setPreview(objectUrl)

    try {
      const path = buildImagePath({ uid, folder, fileName: file.name })
      const url = await uploadFile(file, path)
      // Delete the previous image only after the new one is safely stored.
      if (value) await deleteFile(value).catch(() => {})
      setPreview(url)
      onChange(url)
      toast.success('Image uploaded successfully.')
    } catch (error) {
      setPreview(value || '')
      toast.error(error?.message || 'Image upload failed. Please try again.')
    }
  }

  const handleRemove = async () => {
    const previous = value || preview
    setPreview('')
    onChange('')
    if (previous) await deleteFile(previous).catch(() => {})
    toast.success('Image removed.')
  }

  const hasImage = Boolean(value || preview)

  return (
    <div className={cn('w-full', className)}>
      {label && (
        <p className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">{label}</p>
      )}

      <div className="flex items-center gap-4">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
          {hasImage ? (
            <img src={preview} alt="Upload preview" className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-slate-400">
              <ImagePlus className="h-7 w-7" />
            </span>
          )}
          {uploading && (
            <span className="absolute inset-0 flex items-center justify-center bg-slate-900/50">
              <Loader2 className="h-6 w-6 animate-spin text-white" />
            </span>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            className="hidden"
            onChange={handleFile}
          />
          <Button
            size="sm"
            variant="secondary"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            leftIcon={
              uploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <UploadCloud className="h-4 w-4" />
              )
            }
          >
            {uploading ? `Uploading… ${progress}%` : 'Upload image'}
          </Button>
          {hasImage && !uploading && (
            <Button
              size="sm"
              variant="ghost"
              onClick={handleRemove}
              className="text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-900/20"
              leftIcon={<Trash2 className="h-4 w-4" />}
            >
              Remove
            </Button>
          )}
        </div>
      </div>

      {uploading && (
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-brand-500 transition-all duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  )
}

export default ImageUpload

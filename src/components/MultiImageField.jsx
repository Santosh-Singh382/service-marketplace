// MultiImageField — immediate multi-image uploader for profile arrays such as
// provider portfolio images or certificates. Each selected file is uploaded
// through Cloudinary (via the Express upload API) and the resulting URLs are
// reported via `onChange`, so callers store the array on the user document.

import { useRef, useState } from 'react'
import { ImagePlus, Loader2, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import useUpload from '../hooks/useUpload'
import { buildImagePath, deleteFile } from '../services/uploadService'
import { cn } from '../utils'

const MultiImageField = ({
  existing = [],
  onChange,
  uid,
  folder = 'images',
  label = 'Images',
  maxImages = 6,
  maxSizeMB = 4,
  disabled = false,
}) => {
  const inputRef = useRef(null)
  const [urls, setUrls] = useState(existing)
  const [uploading, setUploading] = useState({})
  const { uploadFile } = useUpload()

  const report = (next) => {
    setUrls(next)
    onChange?.(next)
  }

  const addFiles = async (fileList) => {
    const files = Array.from(fileList || [])
    const room = maxImages - urls.length
    if (room <= 0) {
      toast.error(`You can upload up to ${maxImages} images.`)
      return
    }

    for (const file of files.slice(0, room)) {
      if (!file.type.startsWith('image/')) {
        toast.error(`"${file.name}" is not an image.`)
        continue
      }
      if (file.size > maxSizeMB * 1024 * 1024) {
        toast.error(`"${file.name}" is larger than ${maxSizeMB}MB.`)
        continue
      }

      const key = `${file.name}-${Date.now()}`
      setUploading((prev) => ({ ...prev, [key]: true }))
      try {
        const path = buildImagePath({ uid, folder, fileName: file.name })
        const url = await uploadFile(file, path)
        report([...urls, url])
        toast.success(`Uploaded ${file.name}.`)
      } catch {
        toast.error(`Failed to upload ${file.name}.`)
      } finally {
        setUploading((prev) => {
          const next = { ...prev }
          delete next[key]
          return next
        })
      }
    }
  }

  const remove = async (url) => {
    report(urls.filter((u) => u !== url))
    await deleteFile(url).catch(() => {})
  }

  const totalUploading = Object.keys(uploading).length

  return (
    <div className="w-full">
      {label && (
        <p className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">{label}</p>
      )}

      {urls.length > 0 && (
        <div className="mb-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
          {urls.map((url) => (
            <div
              key={url}
              className="group relative aspect-square overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700"
            >
              <img src={url} alt={label} className="h-full w-full object-cover" />
              {!disabled && (
                <button
                  type="button"
                  onClick={() => remove(url)}
                  className="absolute right-1.5 top-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-900/60 text-white opacity-0 transition group-hover:opacity-100"
                  aria-label="Remove image"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {totalUploading > 0 && (
        <div className="mb-3 flex items-center gap-2 text-sm text-brand-600 dark:text-brand-300">
          <Loader2 className="h-4 w-4 animate-spin" /> Uploading {totalUploading} image
          {totalUploading === 1 ? '' : 's'}…
        </div>
      )}

      {!disabled && urls.length < maxImages && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={totalUploading > 0}
          className={cn(
            'flex w-full flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 px-4 py-6 text-center transition hover:border-brand-400 hover:bg-brand-50/40 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800/40 dark:hover:border-brand-500',
            urls.length === 0 && 'py-8'
          )}
        >
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300">
            <ImagePlus className="h-5 w-5" />
          </span>
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">Add images</p>
          <p className="text-xs text-slate-400 dark:text-slate-500">
            JPG, PNG or WebP · up to {maxSizeMB}MB each
          </p>
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          addFiles(e.target.files)
          e.target.value = ''
        }}
      />
    </div>
  )
}

export default MultiImageField

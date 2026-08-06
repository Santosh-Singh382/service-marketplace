// MultiImageUpload — service image gallery manager. Shows existing images with
// per-image delete and pending uploads with live progress. Because a service
// must exist before its images get a stable path, new files are NOT uploaded
// immediately — the page calls the exposed `upload({ serviceId })` method after
// the service document is created/updated. Files go to Cloudinary via the
// Express upload API.

import { forwardRef, useImperativeHandle, useRef, useState } from 'react'
import { ImagePlus, Loader2, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import useUpload from '../hooks/useUpload'
import { buildServiceImagePath, deleteFile } from '../services/uploadService'

const MultiImageUpload = forwardRef(function MultiImageUpload(
  {
    existing = [],
    onImagesChange,
    maxImages = 6,
    maxSizeMB = 4,
    disabled = false,
    label = 'Service images',
  },
  ref
) {
  const inputRef = useRef(null)
  const [urls, setUrls] = useState(existing)
  const [pending, setPending] = useState([])
  const [progress, setProgress] = useState({})
  const [uploading, setUploading] = useState(false)
  const { uploadFile } = useUpload()

  const urlsRef = useRef(existing)
  const pendingRef = useRef([])

  const report = (nextUrls) => {
    urlsRef.current = nextUrls
    setUrls(nextUrls)
    onImagesChange?.(nextUrls)
  }

  // Upload every pending file under services/{serviceId}/images.
  useImperativeHandle(ref, () => ({
    upload: async ({ serviceId }) => {
      const items = [...pendingRef.current]
      if (items.length === 0) return []
      setUploading(true)
      const uploaded = []
      for (const item of items) {
        try {
          const path = buildServiceImagePath({ serviceId, fileName: item.file.name })
          const url = await uploadFile(item.file, path, (pct) =>
            setProgress((prev) => ({ ...prev, [item.key]: pct }))
          )
          uploaded.push(url)
        } catch {
          toast.error(`Failed to upload ${item.file.name}.`)
        }
      }
      if (uploaded.length > 0) report([...urlsRef.current, ...uploaded])
      pendingRef.current = []
      setPending([])
      setUploading(false)
      return uploaded
    },
    getPendingCount: () => pendingRef.current.length,
    getUrls: () => [...urlsRef.current],
  }))

  const addFiles = (fileList) => {
    const files = Array.from(fileList || [])
    const room = maxImages - urls.length - pending.length
    if (room <= 0) {
      toast.error(`You can upload up to ${maxImages} images.`)
      return
    }

    const accepted = []
    for (const file of files) {
      if (accepted.length >= room) break
      if (!file.type.startsWith('image/')) {
        toast.error(`"${file.name}" is not an image.`)
        continue
      }
      if (file.size > maxSizeMB * 1024 * 1024) {
        toast.error(`"${file.name}" is larger than ${maxSizeMB}MB.`)
        continue
      }
      accepted.push({
        key: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        file,
        preview: URL.createObjectURL(file),
      })
    }

    if (accepted.length > 0) {
      pendingRef.current = [...pendingRef.current, ...accepted]
      setPending(pendingRef.current)
    }
  }

  const removeUrl = async (url) => {
    report(urlsRef.current.filter((u) => u !== url))
    await deleteFile(url).catch(() => {})
    toast.success('Image removed.')
  }

  const cancelPending = (key) => {
    const item = pending.find((p) => p.key === key)
    if (item) URL.revokeObjectURL(item.preview)
    pendingRef.current = pendingRef.current.filter((p) => p.key !== key)
    setPending(pendingRef.current)
    setProgress((prev) => {
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  const total = urls.length + pending.length

  return (
    <div className="w-full">
      {label && (
        <p className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">{label}</p>
      )}

      {total === 0 && (
        <div
          onClick={() => !disabled && inputRef.current?.click()}
          onKeyDown={(e) => e.key === 'Enter' && !disabled && inputRef.current?.click()}
          role="button"
          tabIndex={0}
          className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 px-6 py-10 text-center transition hover:border-brand-400 hover:bg-brand-50/40 dark:border-slate-700 dark:bg-slate-800/40 dark:hover:border-brand-500 dark:hover:bg-slate-800"
        >
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-100 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300">
            <ImagePlus className="h-6 w-6" />
          </span>
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Click to add images
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            JPG, PNG or WebP · up to {maxSizeMB}MB each · {maxImages} max
          </p>
        </div>
      )}

      {total > 0 && (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {urls.map((url) => (
            <div
              key={url}
              className="group relative aspect-square overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700"
            >
              <img src={url} alt="Service" className="h-full w-full object-cover" />
              {!disabled && (
                <button
                  type="button"
                  onClick={() => removeUrl(url)}
                  className="absolute right-1.5 top-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-900/60 text-white opacity-0 transition group-hover:opacity-100"
                  aria-label="Remove image"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}

          {pending.map((item) => (
            <div
              key={item.key}
              className="relative aspect-square overflow-hidden rounded-xl border border-brand-200 dark:border-brand-800"
            >
              <img src={item.preview} alt="Pending upload" className="h-full w-full object-cover" />
              <span className="absolute inset-0 flex items-center justify-center bg-slate-900/50">
                {progress[item.key] === 100 || progress[item.key] === undefined ? (
                  <Loader2 className="h-6 w-6 animate-spin text-white" />
                ) : (
                  <span className="text-xs font-bold text-white">{progress[item.key]}%</span>
                )}
              </span>
              {!disabled && (
                <button
                  type="button"
                  onClick={() => cancelPending(item.key)}
                  className="absolute right-1.5 top-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-900/60 text-white"
                  aria-label="Cancel upload"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}

          {!disabled && total < maxImages && (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="flex aspect-square items-center justify-center rounded-xl border-2 border-dashed border-slate-200 text-slate-400 transition hover:border-brand-400 hover:text-brand-500 disabled:opacity-50 dark:border-slate-700"
              aria-label="Add more images"
            >
              <ImagePlus className="h-6 w-6" />
            </button>
          )}
        </div>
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

      <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
        {total}/{maxImages} images · {uploading ? 'Uploading…' : 'Images save when you submit the form.'}
      </p>
    </div>
  )
})

export default MultiImageUpload

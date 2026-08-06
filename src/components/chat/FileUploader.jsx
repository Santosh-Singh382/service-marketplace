// FileUploader — hidden file input with an optional upload progress bar.
// Accepts images plus common document types; delegates the actual upload to
// the caller via `onFile`.

import { useRef } from 'react'
import { ImagePlus, Paperclip } from 'lucide-react'
import { cn } from '../../utils'

const ACCEPT = 'image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt,.csv'

const FileUploader = ({
  onFile,
  uploading = false,
  progress = 0,
  accept = ACCEPT,
  buttonClassName = '',
  icon = 'clip',
}) => {
  const inputRef = useRef(null)

  const Icon = icon === 'image' ? ImagePlus : Paperclip

  const handleChange = (event) => {
    const file = event.target.files?.[0]
    if (file) onFile(file)
    event.target.value = ''
  }

  return (
    <div className="relative">
      <input ref={inputRef} type="file" accept={accept} className="hidden" onChange={handleChange} />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={cn(
          'inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-brand-600 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-brand-300',
          buttonClassName
        )}
        disabled={uploading}
        title={icon === 'image' ? 'Send an image' : 'Attach a file'}
      >
        <Icon className="h-4 w-4" />
      </button>
      {uploading && (
        <div className="absolute -top-1 -right-1 h-3.5 w-3.5">
          <span className="block h-full w-full animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
          {progress > 0 && (
            <span className="absolute inset-0 flex items-center justify-center text-[7px] font-bold text-brand-600">
              {progress}
            </span>
          )}
        </div>
      )}
    </div>
  )
}

export default FileUploader

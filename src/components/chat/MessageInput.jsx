// MessageInput — text composer with image/file attachment buttons. Enter
// sends, Shift+Enter inserts a newline.

import { useState } from 'react'
import { SendHorizonal } from 'lucide-react'
import FileUploader from './FileUploader'

const MessageInput = ({
  onSend,
  onFile,
  uploading = false,
  progress = 0,
  disabled = false,
}) => {
  const [text, setText] = useState('')

  const submit = () => {
    const value = text.trim()
    if (!value || uploading || disabled) return
    onSend(value)
    setText('')
  }

  return (
    <div className="flex items-end gap-2 border-t border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
      <div className="flex items-center gap-1">
        <FileUploader icon="image" onFile={(f) => onFile(f, 'image')} uploading={uploading} progress={progress} />
        <FileUploader icon="clip" onFile={(f) => onFile(f, 'file')} uploading={uploading} progress={progress} />
      </div>

      <textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault()
            submit()
          }
        }}
        rows={1}
        placeholder="Type a message…"
        disabled={disabled}
        className="max-h-28 min-h-[40px] flex-1 resize-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-500"
      />

      <button
        type="button"
        onClick={submit}
        disabled={!text.trim() || uploading || disabled}
        className="inline-flex h-10 items-center justify-center rounded-xl bg-brand-600 px-3.5 text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
        title="Send message"
      >
        <SendHorizonal className="h-4 w-4" />
      </button>
    </div>
  )
}

export default MessageInput

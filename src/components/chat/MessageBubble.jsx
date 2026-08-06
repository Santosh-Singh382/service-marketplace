// MessageBubble — a single chat message: text, image or file attachment with
// a timestamp and read indicator on messages sent by the current user.

import { Check, CheckCheck, Download, FileText } from 'lucide-react'
import Avatar from '../common/Avatar'
import { MESSAGE_TYPES } from '../../constants'
import { cn, formatTime } from '../../utils'

const MessageBubble = ({ message = {}, mine = false, name = '', photo = '' }) => {
  const type = message.messageType || (message.imageURL ? MESSAGE_TYPES.IMAGE : MESSAGE_TYPES.TEXT)
  const isImage = type === MESSAGE_TYPES.IMAGE || Boolean(message.imageURL)
  const isFile = type === MESSAGE_TYPES.FILE || Boolean(message.fileURL)

  const fileName = message.fileName || (message.fileURL?.split('/').pop() || 'Attachment').split('?')[0]

  return (
    <div className={cn('flex items-end gap-2', mine && 'flex-row-reverse')}>
      <Avatar name={mine ? '' : name} src={mine ? '' : photo} size="sm" />

      <div className={cn('max-w-[78%] space-y-1', mine && 'items-end')}>
        {!mine && <p className="pl-1 text-[11px] font-medium text-slate-400">{name}</p>}

        <div
          className={cn(
            'overflow-hidden rounded-2xl px-3.5 py-2.5 text-sm shadow-sm',
            mine
              ? 'rounded-br-md bg-brand-600 text-white'
              : 'rounded-bl-md border border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
          )}
        >
          {isImage && (
            <a href={message.imageURL} target="_blank" rel="noreferrer" className="block">
              <img
                src={message.imageURL}
                alt="Shared"
                className="mb-1.5 max-h-60 w-full rounded-xl object-cover"
              />
            </a>
          )}
          {isFile && (
            <a
              href={message.fileURL}
              target="_blank"
              rel="noreferrer"
              download
              className={cn(
                'mb-1.5 flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium',
                mine
                  ? 'border-white/25 bg-white/10 hover:bg-white/20'
                  : 'border-slate-200 bg-slate-50 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-700'
              )}
            >
              <FileText className="h-4 w-4 shrink-0" />
              <span className="max-w-[180px] truncate">{fileName}</span>
              <Download className="ml-auto h-4 w-4 shrink-0" />
            </a>
          )}
          {message.text && (
            <p className="whitespace-pre-line break-words">{message.text}</p>
          )}

          <div
            className={cn(
              'mt-1 flex items-center justify-end gap-1 text-[10px]',
              mine ? 'text-white/70' : 'text-slate-400'
            )}
          >
            <span>{formatTime(message.createdAt)}</span>
            {mine &&
              (message.isRead ? (
                <span className="inline-flex" title="Read">
                  <CheckCheck className="h-3.5 w-3.5" />
                </span>
              ) : (
                <span className="inline-flex" title="Sent">
                  <Check className="h-3.5 w-3.5" />
                </span>
              ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default MessageBubble

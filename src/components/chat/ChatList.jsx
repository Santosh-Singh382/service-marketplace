// ChatList — vertical list of a user's conversations with the other party's
// name, last-message preview, relative time and an unread badge.

import { motion } from 'framer-motion'
import { MessagesSquare } from 'lucide-react'
import Avatar from '../common/Avatar'
import EmptyState from '../EmptyState'
import { cn, formatTime } from '../../utils'

const relativeLabel = (value) => {
  if (!value) return ''
  const date = value?.toDate ? value.toDate() : new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const now = new Date()
  const sameDay = date.toDateString() === now.toDateString()
  return sameDay ? formatTime(value) : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

const ChatList = ({
  conversations = [],
  currentUserId = '',
  selectedId = null,
  onSelect = () => {},
  loading = false,
}) => {
  return (
    <div className="flex h-full min-h-[420px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
      <div className="border-b border-slate-200 px-4 py-3 dark:border-slate-700">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Conversations</h2>
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="space-y-2 p-3">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
            ))}
          </div>
        ) : conversations.length === 0 ? (
          <div className="flex h-full items-center justify-center p-4">
            <EmptyState
              icon={MessagesSquare}
              title="No conversations"
              description="Messages with providers and customers will show up here."
            />
          </div>
        ) : (
          conversations.map((conversation, index) => {
            const isCustomer = conversation.customerId === currentUserId
            const otherName = isCustomer
              ? conversation.providerName
              : conversation.customerName
            const otherPhoto = isCustomer
              ? conversation.providerPhoto
              : conversation.customerPhoto
            const unread = isCustomer
              ? conversation.unreadForCustomer ?? 0
              : conversation.unreadForProvider ?? 0

            return (
              <motion.button
                key={conversation.id}
                type="button"
                onClick={() => onSelect(conversation)}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                className={cn(
                  'flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/60',
                  selectedId === conversation.id && 'bg-brand-50 dark:bg-brand-900/20'
                )}
              >
                <Avatar name={otherName} src={otherPhoto} size="md" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {otherName || 'Chat'}
                    </p>
                    <span className="shrink-0 text-[10px] text-slate-400">
                      {relativeLabel(conversation.updatedAt)}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center justify-between gap-2">
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {conversation.lastMessage || 'Say hello…'}
                    </p>
                    {unread > 0 && (
                      <span className="inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white">
                        {unread > 9 ? '9+' : unread}
                      </span>
                    )}
                  </div>
                </div>
              </motion.button>
            )
          })
        )}
      </div>
    </div>
  )
}

export default ChatList

// ChatWindow — the message thread for one conversation: header with the other
// party + online status, scrollable history of MessageBubbles and the input.

import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { MessagesSquare } from 'lucide-react'
import Avatar from '../common/Avatar'
import MessageBubble from './MessageBubble'
import MessageInput from './MessageInput'
import EmptyState from '../EmptyState'

const ChatWindow = ({
  conversation = null,
  currentUserId = '',
  otherParty = { name: '', photo: '' },
  online = false,
  messages = [],
  loading = false,
  onSend = () => {},
  onFile = () => {},
  uploading = false,
  progress = 0,
}) => {
  const scrollRef = useRef(null)
  const isOtherOnline = Boolean(conversation) && online

  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages.length, conversation?.id])

  if (!conversation) {
    return (
      <div className="flex h-full min-h-[420px] items-center justify-center rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
        <EmptyState
          icon={MessagesSquare}
          title="Select a conversation"
          description="Choose a thread from the list to start chatting."
        />
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex h-[calc(100vh-11rem)] min-h-[480px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"
    >
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-700">
        <div className="relative">
          <Avatar name={otherParty.name} src={otherParty.photo} size="md" />
          {isOtherOnline && (
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500 dark:border-slate-900" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-slate-900 dark:text-white">
            {otherParty.name || 'Chat'}
          </p>
          <p className="text-xs text-slate-400">
            {isOtherOnline ? (
              <span className="font-medium text-emerald-500">Online</span>
            ) : (
              'Offline'
            )}
            {conversation.serviceTitle ? ` · ${conversation.serviceTitle}` : ''}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4 dark:bg-slate-950/40">
        {loading ? (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-12 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-800" />
            ))}
          </div>
        ) : messages.length === 0 ? (
          <div className="flex h-full items-center justify-center">
            <EmptyState
              icon={MessagesSquare}
              title="No messages yet"
              description="Say hello to start the conversation."
            />
          </div>
        ) : (
          messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              mine={message.senderId === currentUserId}
              name={otherParty.name}
              photo={otherParty.photo}
            />
          ))
        )}
      </div>

      {/* Composer */}
      <MessageInput onSend={onSend} onFile={onFile} uploading={uploading} progress={progress} />
    </motion.div>
  )
}

export default ChatWindow

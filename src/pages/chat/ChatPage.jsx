// ChatPage — customer/provider shared chat screen. Renders a conversation
// list on the left and the active thread on the right, with realtime
// messages, image/file sharing, read receipts and online status.

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MessagesSquare } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import ChatList from '../../components/chat/ChatList'
import ChatWindow from '../../components/chat/ChatWindow'
import Card from '../../components/common/Card'
import { useRealtimeDoc } from '../../hooks/useRealtimeDoc'
import {
  listenConversations,
  listenMessages,
  markConversationRead,
  markMessageRead,
  sendMessage,
} from '../../services/chatService'
import { startHeartbeat, isOnline } from '../../services/presenceService'
import useUpload from '../../hooks/useUpload'
import { COLLECTIONS, MESSAGE_TYPES, STORAGE_FOLDERS } from '../../constants'
import { cn } from '../../utils'

const ChatPage = () => {
  const { profile } = useAuth()
  const location = useLocation()
  const uid = profile?.id
  const [conversations, setConversations] = useState([])
  const [selected, setSelected] = useState(null)
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const { uploadFile: uploadAttachment, uploading, progress } = useUpload()
  const selectedId = selected?.id ?? null

  const otherId = useMemo(() => {
    if (!selected || !uid) return null
    return selected.customerId === uid ? selected.providerId : selected.customerId
  }, [selected, uid])

  const { docData: otherUser } = useRealtimeDoc(COLLECTIONS.USERS, otherId)

  // Presence heartbeat while the chat is open.
  useEffect(() => {
    const stop = startHeartbeat(uid)
    return stop
  }, [uid])

  // Realtime conversation list.
  useEffect(() => {
    if (!uid) return undefined
    const unsub = listenConversations(uid, (list) => {
      setConversations(list)
      setLoading(false)
    })
    return unsub
  }, [uid])

  // Auto-select the first conversation once loaded, or one requested via
  // navigation state (e.g. "Message provider" on a service page).
  useEffect(() => {
    const target = location.state?.openConversation
    if (target && conversations.length > 0) {
      const match = conversations.find((c) => c.id === target)
      if (match) setSelected(match)
      window.history.replaceState({}, '')
    } else if (!selectedId && conversations.length > 0) {
      setSelected(conversations[0])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversations, location.state])

  // Realtime messages + auto mark received ones as read.
  useEffect(() => {
    if (!selectedId || !uid) {
      setMessages([])
      return undefined
    }
    markConversationRead(selectedId, uid)
    const unsub = listenMessages(selectedId, (list) => {
      setMessages(list)
      list.forEach((message) => {
        if (message.senderId !== uid && !message.isRead) {
          markMessageRead(selectedId, message.id)
        }
      })
    })
    return unsub
  }, [selectedId, uid])

  const handleSelect = useCallback(
    (conversation) => {
      setSelected(conversation)
      if (conversation.id) markConversationRead(conversation.id, uid)
    },
    [uid]
  )

  const handleSend = useCallback(
    async (text) => {
      if (!selectedId) return
      try {
        await sendMessage(selectedId, { senderId: uid, text, messageType: MESSAGE_TYPES.TEXT })
      } catch (error) {
        console.error('Failed to send message:', error)
        toast.error('Failed to send message.')
      }
    },
    [selectedId, uid]
  )

  const handleFile = useCallback(
    async (file, kind) => {
      if (!selectedId || !file) return
      try {
        const isImage = kind === 'image' || file.type?.startsWith('image/')
        const path = `${STORAGE_FOLDERS.CHAT_FILES}/${uid}/${Date.now()}-${file.name
          .replace(/[^a-zA-Z0-9._-]/g, '_')
          .slice(-60)}`
        const url = await uploadAttachment(file, path)
        await sendMessage(selectedId, {
          senderId: uid,
          messageType: isImage ? MESSAGE_TYPES.IMAGE : MESSAGE_TYPES.FILE,
          imageURL: isImage ? url : '',
          fileURL: isImage ? '' : url,
          fileName: file.name,
        })
      } catch (error) {
        console.error('Failed to upload attachment:', error)
        toast.error('Could not upload that file.')
      }
    },
    [selectedId, uid, uploadAttachment]
  )

  const online = isOnline(otherUser)

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Messages</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Chat in real time with customers and providers.
        </p>
      </motion.div>

      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <div className={cn('h-[calc(100vh-9rem)]', selectedId ? 'hidden lg:block' : 'block')}>
          <ChatList
            conversations={conversations}
            currentUserId={uid}
            selectedId={selectedId}
            onSelect={handleSelect}
            loading={loading}
          />
        </div>

        <div className={cn('h-[calc(100vh-9rem)]', selectedId ? 'block' : 'hidden lg:block')}>
          <ChatWindow
            conversation={selected}
            currentUserId={uid}
            otherParty={{
              name: otherUser?.name || (selected ? (selected.customerId === uid ? selected.providerName : selected.customerName) : ''),
              photo: otherUser?.photo || (selected ? (selected.customerId === uid ? selected.providerPhoto : selected.customerPhoto) : ''),
            }}
            online={online}
            messages={messages}
            loading={loading && messages.length === 0}
            onSend={handleSend}
            onFile={handleFile}
            uploading={uploading}
            progress={progress}
          />
        </div>
      </div>

      {!selectedId && (
        <Card className="p-6">
          <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400">
            <MessagesSquare className="h-5 w-5" />
            <p className="text-sm">
              Messages appear here. Use the chat icon on a provider&apos;s profile or service to
              start a conversation.
            </p>
          </div>
        </Card>
      )}
    </div>
  )
}

export default ChatPage

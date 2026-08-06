// Chat service — real-time one-to-one messaging between customers and
// providers. A conversation links the two parties (optionally to a booking's
// service) and holds a `messages` subcollection.
//
// Firestore layout:
//   conversations/{id}               -> { customerId, providerId, serviceId,
//                                        customerName, providerName, lastMessage, updatedAt }
//   conversations/{id}/messages/{m}  -> { senderId, text, fileURL, imageURL,
//                                        messageType, isRead, createdAt }

import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from '../firebase/firebase.config'
import { COLLECTIONS, NOTIFICATION_TYPES } from '../constants'
import { createNotification } from './notificationService'
import { sortByField } from '../utils'

const conversationsRef = collection(db, COLLECTIONS.CONVERSATIONS)

const mapDoc = (d) => ({ id: d.id, ...d.data() })

const messagesRef = (conversationId) =>
  collection(db, COLLECTIONS.CONVERSATIONS, conversationId, 'messages')

/**
 * Find an existing conversation between a customer and a provider for the
 * same service, otherwise create a new one. Denormalised party names/photos
 * keep the conversation list cheap to render.
 * @param {{ customerId, providerId, serviceId?, customerName?, providerName?, customerPhoto?, providerPhoto?, serviceTitle? }} data
 * @returns {Promise<{ id: string, conversation?: object, created: boolean }>}
 */
export const createConversation = async ({
  customerId,
  providerId,
  serviceId = null,
  customerName = '',
  providerName = '',
  customerPhoto = '',
  providerPhoto = '',
  serviceTitle = '',
}) => {
  if (!customerId || !providerId) throw new Error('Both customer and provider are required.')
  if (customerId === providerId) throw new Error('Cannot start a conversation with yourself.')

  const exact = query(
    conversationsRef,
    where('customerId', '==', customerId),
    where('providerId', '==', providerId)
  )
  const existing = await getDocs(exact)
  let match = existing.docs.map(mapDoc).find((c) => !serviceId || c.serviceId === serviceId)
  if (match) return { id: match.id, conversation: match, created: false }

  const now = serverTimestamp()
  const docRef = await addDoc(conversationsRef, {
    customerId,
    providerId,
    serviceId,
    serviceTitle: serviceTitle ?? '',
    customerName: customerName ?? '',
    providerName: providerName ?? '',
    customerPhoto: customerPhoto ?? '',
    providerPhoto: providerPhoto ?? '',
    lastMessage: '',
    unreadForCustomer: 0,
    unreadForProvider: 0,
    createdAt: now,
    updatedAt: now,
  })
  return { id: docRef.id, created: true }
}

/**
 * Send a message into a conversation, bump the conversation's preview +
 * updatedAt and raise a chat notification for the other party.
 * @param {string} conversationId
 * @param {{ senderId, text?, fileURL?, imageURL?, messageType?, isRead? }} data
 */
export const sendMessage = async (
  conversationId,
  { senderId, text = '', fileURL = '', imageURL = '', fileName = '', messageType = 'text', isRead = false }
) => {
  if (!conversationId) throw new Error('Conversation id is required.')
  if (!senderId) throw new Error('A sender is required.')
  if (!text && !fileURL && !imageURL) throw new Error('A message cannot be empty.')

  const now = serverTimestamp()
  const msgRef = await addDoc(messagesRef(conversationId), {
    senderId,
    text: text ?? '',
    fileURL: fileURL ?? '',
    imageURL: imageURL ?? '',
    fileName: fileName ?? '',
    messageType,
    isRead,
    createdAt: now,
  })

  await updateDoc(doc(conversationsRef, conversationId), {
    lastMessage: text || imageURL || fileURL || '',
    updatedAt: now,
  })

  const conversation = await getConversation(conversationId)
  const recipientId =
    conversation?.customerId === senderId ? conversation?.providerId : conversation?.customerId
  if (recipientId && recipientId !== senderId) {
    await updateDoc(doc(conversationsRef, conversationId), {
      [recipientId === conversation.providerId ? 'unreadForProvider' : 'unreadForCustomer']:
        increment(1),
    }).catch(() => {})
    await createNotification({
      userId: recipientId,
      title: 'New message',
      message: `You have a new message${conversation.serviceTitle ? ` about "${conversation.serviceTitle}"` : ''}.`,
      type: NOTIFICATION_TYPES.CHAT,
      relatedId: conversationId,
    }).catch(() => {})
  }

  return { id: msgRef.id }
}

/** Fetch a conversation document by id. Returns `null` when missing. */
export const getConversation = async (conversationId) => {
  if (!conversationId) return null
  const snapshot = await getDoc(doc(conversationsRef, conversationId))
  return snapshot.exists() ? mapDoc(snapshot) : null
}

/**
 * One-shot fetch of all messages in a conversation, oldest first.
 * @returns {Promise<Array>}
 */
export const getMessages = async (conversationId) => {
  if (!conversationId) return []
  const q = query(messagesRef(conversationId), orderBy('createdAt', 'asc'))
  const snapshot = await getDocs(q)
  return snapshot.docs.map(mapDoc)
}

/**
 * Subscribe to a conversation's messages, oldest first. Returns the
 * unsubscribe function.
 * @param {string} conversationId
 * @param {(messages: Array) => void} callback
 */
export const listenMessages = (conversationId, callback) => {
  if (!conversationId) {
    callback([])
    return () => {}
  }
  const q = query(messagesRef(conversationId), orderBy('createdAt', 'asc'))
  return onSnapshot(
    q,
    (snapshot) => callback(snapshot.docs.map(mapDoc)),
    (error) => {
      console.error('listenMessages failed:', error)
      callback([])
    }
  )
}

/** Mark a single message as read. */
export const markMessageRead = async (conversationId, messageId) => {
  if (!conversationId || !messageId) return
  await updateDoc(doc(messagesRef(conversationId), messageId), { isRead: true }).catch(() => {})
}

/** Clear the unread counter for `uid` on a conversation. */
export const markConversationRead = async (conversationId, uid) => {
  if (!conversationId || !uid) return
  const conversation = await getConversation(conversationId)
  if (!conversation) return
  const field =
    conversation.customerId === uid ? 'unreadForCustomer' : 'unreadForProvider'
  await updateDoc(doc(conversationsRef, conversationId), { [field]: 0 }).catch(() => {})
}

/**
 * Fetch a user's conversations (as customer or provider), newest first.
 * Merged client-side so no composite index is required.
 */
export const getConversations = async (uid) => {
  if (!uid) return []
  const [asCustomer, asProvider] = await Promise.all([
    getDocs(query(conversationsRef, where('customerId', '==', uid))),
    getDocs(query(conversationsRef, where('providerId', '==', uid))),
  ])
  const merged = [...asCustomer.docs, ...asProvider.docs].map(mapDoc)
  return sortByField(merged, 'updatedAt', 'desc')
}

/**
 * Subscribe to a user's conversations in realtime. Merges the two role
 * queries client-side and emits a sorted array. Returns unsubscribe fn.
 * @param {string} uid
 * @param {(conversations: Array) => void} callback
 */
export const listenConversations = (uid, callback) => {
  if (!uid) {
    callback([])
    return () => {}
  }

  let customerList = []
  let providerList = []

  const emit = () => {
    const byId = new Map()
    customerList.forEach((c) => byId.set(c.id, c))
    providerList.forEach((c) => byId.set(c.id, c))
    callback(sortByField([...byId.values()], 'updatedAt', 'desc'))
  }

  const unsubscribes = [
    onSnapshot(query(conversationsRef, where('customerId', '==', uid)), (snap) => {
      customerList = snap.docs.map(mapDoc)
      emit()
    }),
    onSnapshot(query(conversationsRef, where('providerId', '==', uid)), (snap) => {
      providerList = snap.docs.map(mapDoc)
      emit()
    }),
  ]
  return () => unsubscribes.forEach((unsub) => unsub())
}

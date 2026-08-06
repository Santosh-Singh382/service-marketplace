// Complaint service — user-raised complaints and admin resolution workflow.
// Complaints are stored in the `complaints` collection; admins update status
// and reply, users are notified when a complaint moves forward.

import { addDoc, collection, doc, getDocs, query, serverTimestamp, updateDoc, where } from 'firebase/firestore'
import { db } from '../firebase/firebase.config'
import { COLLECTIONS, COMPLAINT_STATUS, NOTIFICATION_TYPES } from '../constants'
import { sortByField } from '../utils'
import { createNotification } from './notificationService'

const complaintsRef = collection(db, COLLECTIONS.COMPLAINTS)

const mapDoc = (d) => ({ id: d.id, ...d.data() })

/**
 * Submit a complaint on behalf of a user.
 * @param {{
 *   userId: string, userName: string, userPhoto?: string, role?: string,
 *   subject: string, message: string, relatedId?: string, relatedType?: string,
 * }} data
 */
export const createComplaint = async ({ userId, userName, userPhoto = '', role = '', subject, message, relatedId = null, relatedType = '' }) => {
  if (!userId) throw new Error('A user is required.')
  if (!subject?.trim()) throw new Error('Subject is required.')
  if (!message?.trim()) throw new Error('Please describe the issue.')

  const docRef = await addDoc(complaintsRef, {
    userId,
    userName: userName ?? '',
    userPhoto: userPhoto ?? '',
    role: role ?? '',
    subject: subject.trim(),
    message: message.trim(),
    relatedId: relatedId ?? null,
    relatedType: relatedType ?? '',
    status: COMPLAINT_STATUS.OPEN,
    adminReply: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return { id: docRef.id }
}

/** Fetch every complaint, newest first (admin only). */
export const getComplaints = async () => {
  const snapshot = await getDocs(complaintsRef)
  return sortByField(snapshot.docs.map(mapDoc), 'createdAt', 'desc')
}

/** Fetch a user's own complaints, newest first. */
export const getComplaintsByUser = async (userId) => {
  if (!userId) return []
  const q = query(complaintsRef, where('userId', '==', userId))
  const snapshot = await getDocs(q)
  return sortByField(snapshot.docs.map(mapDoc), 'createdAt', 'desc')
}

/** Update a complaint's status (admin only) and notify the reporter. */
export const updateComplaintStatus = async (complaintId, status) => {
  if (!complaintId) return
  if (!Object.values(COMPLAINT_STATUS).includes(status)) throw new Error('Invalid complaint status.')
  await updateDoc(doc(complaintsRef, complaintId), { status, updatedAt: serverTimestamp() })
}

/** Attach an admin reply (admin only) and notify the reporter. */
export const replyToComplaint = async (complaint, reply) => {
  if (!complaint?.id) return
  if (!reply?.trim()) throw new Error('Reply cannot be empty.')
  await updateDoc(doc(complaintsRef, complaint.id), {
    adminReply: reply.trim(),
    status: COMPLAINT_STATUS.RESOLVED,
    updatedAt: serverTimestamp(),
  })
  await createNotification({
    userId: complaint.userId,
    title: 'Your complaint was answered',
    message: `"${complaint.subject || 'Your complaint'}" — ${reply.trim().slice(0, 120)}`,
    type: NOTIFICATION_TYPES.SYSTEM,
    relatedId: complaint.id,
  })
}

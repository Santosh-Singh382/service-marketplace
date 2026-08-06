// Support service — admin-side management of support tickets.
// Ticket creation is user-facing; this module covers listing every ticket and
// updating its status (admin only, enforced in Firestore rules).

import { collection, doc, getDocs, updateDoc } from 'firebase/firestore'
import { db } from '../firebase/firebase.config'
import { COLLECTIONS } from '../constants'
import { sortByField } from '../utils'

const supportRef = collection(db, COLLECTIONS.SUPPORT)

const mapDoc = (d) => ({ id: d.id, ...d.data() })

/** Fetch every support ticket, newest first (admin only). */
export const getTickets = async () => {
  const snapshot = await getDocs(supportRef)
  return sortByField(snapshot.docs.map(mapDoc), 'createdAt', 'desc')
}

/** Update a ticket's status / assignee (admin only). */
export const updateTicketStatus = async (ticketId, status, { assignee = null } = {}) => {
  if (!ticketId) return
  const patch = { status }
  if (assignee) patch.assignee = assignee
  await updateDoc(doc(supportRef, ticketId), patch)
}

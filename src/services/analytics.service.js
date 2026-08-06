// Analytics service — lightweight real-data queries used by the dashboards.
// Counts, lists and sums from Firestore so Phase 2 dashboards never hard-code
// numbers. Phase 3 collections simply start at zero until data exists.

import { collection, getDocs, query, where } from 'firebase/firestore'
import { db } from '../firebase/firebase.config'
import { sortByField } from '../utils'

/**
 * Count documents, optionally filtered by a field and/or status.
 * Filtering by status happens client-side so multi-field queries never need
 * a composite index.
 * @param {{ collection: string, field?: string, value?: any, statusField?: string, statusValue?: any }} spec
 * @returns {Promise<number>}
 */
export const countDocs = async ({ collection: collectionPath, field, value, statusField, statusValue }) => {
  if (field && (value === undefined || value === null)) return 0
  let q = collection(db, collectionPath)
  if (field) q = query(q, where(field, '==', value))
  const snapshot = await getDocs(q)
  let matches = snapshot.docs
  if (statusField) matches = matches.filter((d) => d.data()[statusField] === statusValue)
  return matches.length
}

/**
 * List documents, optionally filtered, then sorted/limited client-side.
 * Sorting happens in JS (instead of a server-side orderBy) so filtered queries
 * never require a composite index.
 * @param {{ collection: string, field?: string, value?: any, orderByField?: string, direction?: 'asc'|'desc', limitCount?: number }} spec
 */
export const listDocs = async ({ collection: collectionPath, field, value, orderByField, direction = 'desc', limitCount }) => {
  if (field && (value === undefined || value === null)) return []
  let q = collection(db, collectionPath)
  if (field) q = query(q, where(field, '==', value))
  const snapshot = await getDocs(q)
  let docs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
  if (orderByField) docs = sortByField(docs, orderByField, direction)
  if (limitCount) docs = docs.slice(0, limitCount)
  return docs
}

/**
 * Sum a numeric field across matching documents.
 * Status filtering happens client-side to avoid composite-index requirements.
 * @param {{ collection: string, field?: string, value?: any, statusField?: string, statusValue?: any, sumField: string }} spec
 */
export const sumDocs = async ({ collection: collectionPath, field, value, statusField, statusValue, sumField }) => {
  if (field && (value === undefined || value === null)) return 0
  let q = collection(db, collectionPath)
  if (field) q = query(q, where(field, '==', value))
  const snapshot = await getDocs(q)
  let matches = snapshot.docs
  if (statusField) matches = matches.filter((d) => d.data()[statusField] === statusValue)
  return matches.reduce((total, d) => total + (Number(d.data()[sumField]) || 0), 0)
}

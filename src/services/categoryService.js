// Category service — all Firestore read/write for the `categories` collection.
// Categories are managed by admins (see firestore.rules) and can be referenced
// by the public marketplace for filters and tiles.

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore'
import { db } from '../firebase/firebase.config'
import { COLLECTIONS } from '../constants'

const categoriesRef = collection(db, COLLECTIONS.CATEGORIES)

const mapDoc = (d) => ({ id: d.id, ...d.data() })

/** Fetch every category, alphabetically by name. */
export const getAllCategories = async () => {
  const snapshot = await getDocs(categoriesRef)
  return snapshot.docs
    .map(mapDoc)
    .sort((a, b) => String(a.name ?? '').localeCompare(String(b.name ?? '')))
}

/** Fetch a single category by id. Returns `null` when it doesn't exist. */
export const getCategoryById = async (id) => {
  if (!id) return null
  const snapshot = await getDoc(doc(categoriesRef, id))
  return snapshot.exists() ? mapDoc(snapshot) : null
}

/**
 * Create a category.
 * @param {{ name: string, icon?: string, description?: string }} data
 */
export const createCategory = async (data = {}) => {
  if (!data.name?.trim()) throw new Error('Category name is required.')
  const docRef = await addDoc(categoriesRef, {
    name: data.name.trim(),
    icon: data.icon?.trim() || 'Tags',
    description: data.description?.trim() || '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return { id: docRef.id }
}

/** Update a category's name/icon/description. Always stamps `updatedAt`. */
export const updateCategory = async (id, data = {}) => {
  if (!id) throw new Error('Category id is required.')
  if (data.name !== undefined && !data.name.trim()) {
    throw new Error('Category name is required.')
  }
  const patch = {
    name: data.name?.trim(),
    icon: data.icon?.trim(),
    description: data.description?.trim(),
    updatedAt: serverTimestamp(),
  }
  Object.keys(patch).forEach((key) => {
    if (patch[key] === undefined) delete patch[key]
  })
  await updateDoc(doc(categoriesRef, id), patch)
  return getCategoryById(id)
}

/** Delete a category. Services keep their `category` string field. */
export const deleteCategory = async (id) => {
  if (!id) throw new Error('Category id is required.')
  await deleteDoc(doc(categoriesRef, id))
}

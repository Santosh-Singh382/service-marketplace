// Upload service — Cloudinary-backed media uploads via the Express API.
// Replaces the previous Firebase Storage integration: files are uploaded to
// Cloudinary through `POST /api/upload` and only the returned URLs are stored
// in Firestore. No Firebase Storage is used anywhere.
//
//   uploadFile(file, path, onProgress)  -> Cloudinary secure URL
//   deleteFile(url)                     -> removes the asset from Cloudinary
//   buildImagePath(...)                 -> folder path (e.g. profile-images/uid/x.jpg)
//   buildServiceImagePath(...)          -> folder path (e.g. services/id/images/x.jpg)

import axios from 'axios'
import { getIdToken } from 'firebase/auth'
import { auth } from '../firebase/firebase.config'

// In development the Vite dev server proxies /api to the Express server.
// Set VITE_API_URL to the deployed backend URL for production.
const API_URL = import.meta.env.VITE_API_URL || '/api'

const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/avif',
  'image/bmp',
  'application/pdf',
])

const safeExtension = (fileName = '') => {
  const ext = fileName.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '')
  return /^(jpg|jpeg|png|gif|webp|avif|bmp|pdf)$/.test(ext) ? ext : 'jpg'
}

/**
 * Build a unique folder path for an image, e.g.
 * `profile-images/{uid}/1699999999999-a1b2c3.jpg`. The segment before the
 * file name becomes the Cloudinary folder.
 */
export const buildImagePath = ({ uid = 'anonymous', folder = 'images', fileName = 'image.jpg' }) => {
  const stamp = Date.now()
  const rand = Math.random().toString(36).slice(2, 8)
  return `${folder}/${uid}/${stamp}-${rand}.${safeExtension(fileName)}`
}

/**
 * Build a unique folder path for a service image, e.g.
 * `services/{serviceId}/images/1699999999999-a1b2c3.jpg`.
 */
export const buildServiceImagePath = ({ serviceId = 'draft', fileName = 'image.jpg' }) => {
  const stamp = Date.now()
  const rand = Math.random().toString(36).slice(2, 8)
  return `services/${serviceId}/images/${stamp}-${rand}.${safeExtension(fileName)}`
}

/** Resolve the current user's Firebase ID token, or throw. */
const getAuthToken = async () => {
  const user = auth?.currentUser
  if (!user) throw new Error('You must be signed in to upload files.')
  return getIdToken(user)
}

/** Derive the Cloudinary folder from a storage-style path. */
const folderFromPath = (path = '') => {
  const index = path.lastIndexOf('/')
  return index > 0 ? path.slice(0, index) : 'uploads'
}

/**
 * Upload a file to Cloudinary via the Express API.
 * @param {File} file
 * @param {string} path Folder path (see buildImagePath / buildServiceImagePath)
 * @param {(progress: number) => void} [onProgress] 0–100
 * @returns {Promise<string>} Cloudinary secure URL
 */
export const uploadFile = async (file, path, onProgress) => {
  if (!file) throw new Error('No file selected.')

  const mime = (file.type || '').toLowerCase()
  if (!ALLOWED_TYPES.has(mime)) {
    throw new Error('This file type is not supported.')
  }

  const maxMB = Number(import.meta.env.VITE_MAX_UPLOAD_SIZE_MB) || 10
  if (file.size > maxMB * 1024 * 1024) {
    throw new Error(`File must be smaller than ${maxMB}MB.`)
  }

  const formData = new FormData()
  formData.append('file', file)
  formData.append('folder', folderFromPath(path))

  const token = await getAuthToken()
  // Note: do NOT set Content-Type here. Axios hands the FormData to the
  // browser's XHR/fetch, which adds the correct `multipart/form-data; boundary=…`
  // header automatically. Setting it manually drops the boundary and breaks multer.
  let response
  try {
    response = await axios.post(`${API_URL}/upload`, formData, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      onUploadProgress: (event) => {
        if (event.total) {
          onProgress?.(Math.round((event.loaded / event.total) * 100))
        }
      },
    })
  } catch (error) {
    // Surface the server's JSON error message (e.g. file-type rejected,
    // too large, invalid token) instead of a generic axios message.
    const message = error?.response?.data?.message
    if (message) throw new Error(message)
    if (error?.response?.status === 413) throw new Error('File is too large.')
    if (error?.code === 'ERR_NETWORK') {
      throw new Error('Upload server is not reachable. Is it running?')
    }
    throw error
  }

  const url = response?.data?.data?.url
  if (!url) throw new Error('Upload succeeded but no URL was returned.')
  return url
}

/**
 * Extract the Cloudinary public id (folder + id, no extension) from an asset
 * URL so the backend can delete it: `.../upload/v123/folder/id.jpg` -> `folder/id`.
 */
export const extractPublicId = (url) => {
  try {
    const pathname = new URL(url).pathname
    const segments = pathname.split('/')
    const versionIndex = segments.findIndex((segment) => /^v\d+$/.test(segment))
    if (versionIndex === -1) return null
    const idWithExtension = segments.slice(versionIndex + 1).join('/')
    return idWithExtension.replace(/\.[a-z0-9]+$/i, '')
  } catch {
    return null
  }
}

/**
 * Delete a Cloudinary asset by its stored URL. Silently ignores non-Cloudinary
 * or already-deleted assets so cleanup is safe to fire-and-forget.
 */
export const deleteFile = async (url) => {
  if (!url || typeof url !== 'string') return
  const publicId = extractPublicId(url)
  if (!publicId) return
  const token = await getAuthToken()
  try {
    await axios.delete(`${API_URL}/upload`, {
      params: { public_id: publicId },
      headers: { Authorization: `Bearer ${token}` },
    })
  } catch (error) {
    if (error?.response?.status !== 404) throw error
  }
}

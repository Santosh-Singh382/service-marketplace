// Upload middleware — multer wired to Cloudinary storage.
// Enforces file-type allowlist and a maximum size before anything reaches
// Cloudinary, so malicious or oversized files are rejected early.

import multer from 'multer'
import { CloudinaryStorage } from 'multer-storage-cloudinary'
import cloudinary from '../config/cloudinary.js'

// MIME types we accept. Images are the primary use case; a couple of safe
// document types are allowed for chat attachments. Anything else is rejected.
export const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/avif',
  'image/bmp',
  'application/pdf',
])

const MAX_FILE_SIZE_MB = Number(process.env.MAX_UPLOAD_SIZE_MB) || 10
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024

// Folder for the upload is derived from the client (a Cloudinary "folder"
// keeps the same organisation the app previously had under Firebase Storage).
const storage = new CloudinaryStorage({
  cloudinary,
  params: (req) => {
    const folder = String(req.body?.folder || 'uploads')
      .replace(/[^\w/-]/g, '')
      .replace(/^\/+|\/+$/g, '')
      .slice(0, 120)
    return {
      folder,
      resource_type: 'auto',
      public_id: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
      overwrite: false,
    }
  },
})

const fileFilter = (req, file, cb) => {
  const mime = (file.mimetype || '').toLowerCase()
  if (!ALLOWED_MIME_TYPES.has(mime)) {
    const error = new Error(`File type "${file.mimetype || 'unknown'}" is not allowed.`)
    error.code = 'FILE_TYPE_NOT_ALLOWED'
    return cb(error, false)
  }
  return cb(null, true)
}

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
})

export const UPLOAD_LIMITS = {
  maxFileSizeMB: MAX_FILE_SIZE_MB,
  allowedTypes: [...ALLOWED_MIME_TYPES],
}

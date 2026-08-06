// Upload routes — authenticated endpoints for Cloudinary uploads and deletes.

import { Router } from 'express'
import { requireAuth } from '../middleware/auth.js'
import { upload } from '../middleware/upload.js'
import { deleteFile, uploadFile } from '../controllers/uploadController.js'

const router = Router()

// POST /api/upload — upload a single file (image/pdf). Auth required.
router.post('/', requireAuth, (req, res) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      console.error('[upload] Multer/Cloudinary error:', err)
      const status = err.code === 'FILE_TYPE_NOT_ALLOWED' ? 400 : err.code === 'LIMIT_FILE_SIZE' ? 413 : 500
      const isBadCredentials = err.http_code === 401 || /invalid.*(key|signature)|unauthorized|authentication problem/i.test(String(err?.message || ''))
      const message =
        err.code === 'FILE_TYPE_NOT_ALLOWED'
          ? 'This file type is not allowed.'
          : err.code === 'LIMIT_FILE_SIZE'
            ? 'File is too large.'
            : isBadCredentials
              ? 'Cloudinary credentials are invalid or missing.'
              : err.message || 'Upload failed.'
      return res.status(status).json({ success: false, message })
    }
    return uploadFile(req, res)
  })
})

// DELETE /api/upload?public_id=<id> — remove an uploaded asset. Auth required.
router.delete('/', requireAuth, deleteFile)

export default router

// Upload controller — handles file upload to Cloudinary and file deletion.
// Runs after `requireAuth` and the multer middleware.

import cloudinary from '../config/cloudinary.js'

const extractPublicId = (value) => {
  if (!value || typeof value !== 'string') return null
  const id = decodeURIComponent(value.trim())
  if (!id || id.length > 200) return null
  return id
}

/**
 * POST /api/upload
 * Single-file upload. `file` (multipart) and optional `folder` (form field).
 * Returns the Cloudinary secure URL plus metadata.
 *
 * Note: multer-storage-cloudinary v4 copies only `path` (secure_url),
 * `size` (bytes) and `filename` (public_id) onto `req.file`, so the remaining
 * fields are derived here.
 */
export const uploadFile = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file was provided.' })
  }

  const file = req.file
  const url = file.path || file.secure_url || ''
  const publicId = file.filename || file.public_id || ''
  const folder = publicId.includes('/') ? publicId.slice(0, publicId.lastIndexOf('/')) : ''
  const resourceType = /\/raw\/upload\//.test(url) ? 'raw' : 'image'
  const format = String(file.mimetype || '').split('/')[1] || file.format || ''

  return res.status(201).json({
    success: true,
    data: {
      url,
      publicId,
      folder,
      format,
      resourceType,
      size: file.size || file.bytes || 0,
    },
  })
}

/**
 * DELETE /api/upload?public_id=<id>
 * Removes an asset from Cloudinary by its public id. The public id is derived
 * client-side from the stored URL, so Firestore keeps URLs only.
 */
const destroyAsset = async (publicId) => {
  // Images are the default; PDFs/other docs are stored as `raw` assets, so
  // fall back to that resource type when the image lookup misses.
  const image = await cloudinary.uploader.destroy(publicId, { resource_type: 'image' })
  if (image.result === 'ok' || image.result === 'not found') return image
  return cloudinary.uploader.destroy(publicId, { resource_type: 'raw' })
}

export const deleteFile = async (req, res) => {
  const publicId = extractPublicId(req.query.public_id)
  if (!publicId) {
    return res.status(400).json({ success: false, message: 'A public_id is required.' })
  }

  try {
    const result = await destroyAsset(publicId)
    if (result.result === 'not found') {
      return res.status(404).json({ success: false, message: 'Asset not found.' })
    }
    return res.json({ success: true, data: { publicId, result: result.result } })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error?.message || 'Could not delete the asset.',
    })
  }
}

// useUpload — reusable upload state + action for Cloudinary uploads.
// Wraps uploadService.uploadFile with loading, progress and error state so
// components get consistent UI behaviour (spinner, progress bar, error text).

import { useCallback, useState } from 'react'
import { uploadFile as uploadToCloudinary } from '../services/uploadService'

/**
 * @returns {{
 *   uploadFile: (file: File, path?: string, onProgress?: (p: number) => void) => Promise<string>,
 *   uploading: boolean,
 *   progress: number,
 *   error: string | null,
 * }}
 */
const useUpload = () => {
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState(null)

  const uploadFile = useCallback(async (file, path, onProgress) => {
    setError(null)
    setProgress(0)
    setUploading(true)
    try {
      const url = await uploadToCloudinary(file, path, (next) => {
        setProgress(next)
        onProgress?.(next)
      })
      return url
    } catch (err) {
      const message = err?.message || 'Upload failed. Please try again.'
      setError(message)
      throw err
    } finally {
      setUploading(false)
    }
  }, [])

  return { uploadFile, uploading, progress, error }
}

export default useUpload

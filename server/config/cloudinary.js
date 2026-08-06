// Cloudinary configuration.
// Reads credentials from environment variables (see .env at the repo root or
// server/.env). The upload API uses this client for every image/file operation.

import { v2 as cloudinary } from 'cloudinary'
import dotenv from 'dotenv'
import { fileURLToPath } from 'node:url'

// Prefer the repo-root `.env` (shared with the Vite app), falling back to
// `server/.env` for isolated deployments.
dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) })
dotenv.config({ path: fileURLToPath(new URL('./.env', import.meta.url)) })

const required = ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET']
const missing = required.filter((key) => !process.env[key])

// Log whether each variable is loaded — never print the values.
required.forEach((key) => {
  console.log(`[cloudinary] ${key} = ${process.env[key] ? 'present' : 'MISSING'}`)
})

if (missing.length > 0) {
  console.warn(
    `[cloudinary] Missing env vars: ${missing.join(', ')}. Uploads will fail until they are set.`
  )
}

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export default cloudinary

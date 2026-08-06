// Service Marketplace upload server.
// A small Express API that uploads files to Cloudinary. Firebase Auth and
// Firestore stay in the frontend; this server only verifies the Firebase ID
// token and proxies media to Cloudinary.
//
// Run:  node server/index.js   (or: npm --prefix server start)

import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { fileURLToPath } from 'node:url'
import uploadRoutes from './routes/uploadRoutes.js'
import { UPLOAD_LIMITS } from './middleware/upload.js'

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) })
dotenv.config({ path: fileURLToPath(new URL('./.env', import.meta.url)) })

const app = express()

app.use(cors({ origin: process.env.CORS_ORIGIN || true }))
app.use(express.json())

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    data: { status: 'ok', uploadLimits: UPLOAD_LIMITS },
  })
})

app.use('/api/upload', uploadRoutes)

// Fallback error handler (keeps multer/async errors as JSON, never HTML).
app.use((err, req, res, next) => {
  console.error('[upload] Unhandled error:', err)
  if (res.headersSent) return next(err)
  return res
    .status(500)
    .json({ success: false, message: err?.message || 'Unexpected server error.' })
})

// 404 handler — unknown /api routes return JSON, not HTML.
app.use('/api', (req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` })
})

const port = Number(process.env.PORT) || 4000
app.listen(port, () => {
  console.log(`[upload] Upload API listening on http://localhost:${port}`)
})

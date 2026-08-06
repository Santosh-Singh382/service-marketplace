// Authentication middleware.
//
// Every upload endpoint is protected by a Firebase ID token sent as
// `Authorization: Bearer <idToken>`. The token is verified against Firebase
// Identity Toolkit (`accounts:lookup`) — no firebase-admin service account is
// required, so the backend stays lightweight and works with the existing web
// API key (VITE_FIREBASE_API_KEY / FIREBASE_API_KEY in `.env`).

const LOOKUP_URL = 'https://identitytoolkit.googleapis.com/v1/accounts:lookup'
const apiKey = () => process.env.FIREBASE_API_KEY || process.env.VITE_FIREBASE_API_KEY || ''

/**
 * Express middleware. Rejects requests without a valid Firebase ID token.
 * On success attaches `req.user = { uid, email, name }`.
 */
export const requireAuth = async (req, res, next) => {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : ''

  if (!token) {
    return res.status(401).json({ success: false, message: 'Authentication required.' })
  }

  const key = apiKey()
  if (!key) {
    console.error('[auth] Missing FIREBASE_API_KEY / VITE_FIREBASE_API_KEY.')
    return res.status(503).json({ success: false, message: 'Server auth is not configured.' })
  }

  try {
    const response = await fetch(`${LOOKUP_URL}?key=${encodeURIComponent(key)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: token }),
    })
    const data = await response.json()

    if (!response.ok) {
      const code = data?.error?.message || ''
      const isInvalid = /INVALID_ID_TOKEN|TOKEN_EXPIRED|USER_DISABLED|USER_NOT_FOUND/i.test(code)
      if (isInvalid) {
        return res.status(401).json({ success: false, message: 'Invalid or expired authentication token.' })
      }
      console.error('[auth] Token verification failed:', code)
      return res.status(503).json({ success: false, message: 'Could not verify authentication. Try again.' })
    }

    const user = data?.users?.[0]
    if (!user?.localId) {
      return res.status(401).json({ success: false, message: 'Invalid or expired authentication token.' })
    }

    req.user = {
      uid: user.localId,
      email: user.email || '',
      name: user.displayName || '',
    }
    return next()
  } catch (error) {
    console.error('[auth] Token verification request failed:', error)
    return res.status(503).json({ success: false, message: 'Could not verify authentication. Try again.' })
  }
}

// Firebase v11 modular SDK initialization.
// Reads configuration from Vite environment variables (`.env`).
// Make sure `.env` values start with VITE_ so they are exposed to the client.
//
// Firebase is used for Authentication and Firestore only. All file/image
// uploads go through Cloudinary via the Express upload API (uploadService.js).

import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

// Initialise the Firebase app once per page load.
const app = initializeApp(firebaseConfig)

// Service exports — auth and firestore back the whole app.
export const auth = getAuth(app)
export const db = getFirestore(app)

export default app

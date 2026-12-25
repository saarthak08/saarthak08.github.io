import { getAnalytics, isSupported, logEvent } from 'firebase/analytics'
import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
}

export const ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL || 'saarthakgupta08@gmail.com'

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId,
)

let db = null
let auth = null
let storage = null
let googleProvider = null
let analyticsPromise = null

if (isFirebaseConfigured) {
  const app = initializeApp(firebaseConfig)
  db = getFirestore(app)
  auth = getAuth(app)
  storage = getStorage(app)
  googleProvider = new GoogleAuthProvider()

  if (firebaseConfig.measurementId && typeof window !== 'undefined') {
    analyticsPromise = isSupported()
      .then((supported) => (supported ? getAnalytics(app) : null))
      .catch(() => null)
  }
}

export async function trackEvent(name, params = {}) {
  if (!analyticsPromise) return
  try {
    const analytics = await analyticsPromise
    if (analytics) {
      logEvent(analytics, name, params)
    }
  } catch {
    // ignore analytics errors (e.g. ad blockers)
  }
}

export { db, auth, storage, googleProvider }

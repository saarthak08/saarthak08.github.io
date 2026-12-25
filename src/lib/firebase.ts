import { getAnalytics, isSupported, logEvent, type Analytics } from 'firebase/analytics'
import { initializeApp } from 'firebase/app'
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check'
import { getAuth, GoogleAuthProvider, type Auth } from 'firebase/auth'
import { getFirestore, type Firestore } from 'firebase/firestore'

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

let db: Firestore | null = null
let auth: Auth | null = null
let googleProvider: GoogleAuthProvider | null = null
let analyticsPromise: Promise<Analytics | null> | null = null

if (isFirebaseConfigured) {
  const app = initializeApp(firebaseConfig)
  db = getFirestore(app)
  auth = getAuth(app)
  googleProvider = new GoogleAuthProvider()

  if (firebaseConfig.measurementId && typeof window !== 'undefined') {
    analyticsPromise = isSupported()
      .then((supported) => (supported ? getAnalytics(app) : null))
      .catch(() => null)
  }

  const appCheckSiteKey = import.meta.env.VITE_FIREBASE_APPCHECK_SITE_KEY
  if (appCheckSiteKey && typeof window !== 'undefined') {
    try {
      initializeAppCheck(app, {
        provider: new ReCaptchaEnterpriseProvider(appCheckSiteKey),
        isTokenAutoRefreshEnabled: true,
      })
    } catch {
      // ignore App Check init errors in restricted environments
    }
  }
}

export async function trackEvent(name: string, params: Record<string, unknown> = {}) {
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

export { db, auth, googleProvider }

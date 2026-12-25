import { useEffect, useState } from 'react'
import { profile } from '../data/profile'
import { isFirebaseConfigured } from '../lib/firebase'
import { fetchResumeUrl } from '../lib/firebaseService'

export function useResumeUrl() {
  const [url, setUrl] = useState(profile.resumeUrl)

  useEffect(() => {
    if (!isFirebaseConfigured) return
    let active = true
    fetchResumeUrl(profile.resumeUrl).then((resolved) => {
      if (active && resolved) setUrl(resolved)
    })
    return () => {
      active = false
    }
  }, [])

  return url
}

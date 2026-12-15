/**
 * @module frontend/src/context/useServerStatus
 * @description React hook that monitors backend availability.
 */
import { useEffect, useState } from 'react'
import { API_BASE_URL } from './api'

// How often to re-check that the server is reachable, and how long to wait for an answer.
const STATUS_POLL_MS = 15000
const STATUS_TIMEOUT_MS = 5000

// Server state: any proper answer from the API (even "401 not signed in") means it is up and can respond;
// no answer, a timeout or a 5xx error means it is down. Re-checked regularly and when the tab/network comes back.
// Returns ['checking' | 'online' | 'offline', setStatus] so a chat request can also report what it saw.
export default function useServerStatus() {
  const [serverStatus, setServerStatus] = useState('checking')

  useEffect(() => {
    let cancelled = false

    const check = async () => {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), STATUS_TIMEOUT_MS)
      try {
        const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
          credentials: 'include',
          signal: controller.signal,
        })
        if (!cancelled) setServerStatus(response.status >= 500 ? 'offline' : 'online')
      } catch {
        if (!cancelled) setServerStatus('offline')
      } finally {
        clearTimeout(timer)
      }
    }

    const onVisible = () => {
      if (document.visibilityState === 'visible') check()
    }
    const onOffline = () => setServerStatus('offline')

    check()
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') check()
    }, STATUS_POLL_MS)
    window.addEventListener('online', check)
    window.addEventListener('offline', onOffline)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      cancelled = true
      clearInterval(interval)
      window.removeEventListener('online', check)
      window.removeEventListener('offline', onOffline)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])

  return [serverStatus, setServerStatus]
}

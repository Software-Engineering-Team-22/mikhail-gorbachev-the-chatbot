/**
 * @module frontend/src/context/usePreferences
 * @description React hook for persisted text-size preferences.
 */
import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'converse-prototype-v1'

// Saved display preferences (text size), kept in localStorage and applied to the page.
export default function usePreferences() {
  const [saved, setSaved] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY))
      return { textSize: 'standard', ...stored }
    } catch {
      return { textSize: 'standard' }
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved))
    } catch {
      // Preferences remain usable for the current session if storage is unavailable.
    }
  }, [saved])

  useEffect(() => {
    document.documentElement.dataset.textSize = saved.textSize
  }, [saved.textSize])

  const setTextSize = useCallback((textSize) => {
    setSaved((previous) => ({ ...previous, textSize }))
  }, [])

  return { textSize: saved.textSize, setTextSize }
}

/**
 * @module frontend/src/topics/useTransitionedTopic
 * @description React hook for timed topic transitions.
 */
import { useEffect, useRef, useState } from 'react'
import { imageFor } from './images'

export const OUT_MS = 380 // fade-out of the old image + commentary

// Keeps what is *displayed* (image + commentary together) one step behind the
// identified topic, so both leave and enter in the same animation.
// phase: 'idle' | 'out' | 'in'
export default function useTransitionedTopic(topic) {
  const [shown, setShown] = useState(topic)
  const [phase, setPhase] = useState('idle')
  const latest = useRef(topic)
  latest.current = topic

  useEffect(() => {
    if (topic.id === shown.id) return
    let cancelled = false
    setPhase('out')
    // start loading the new picture while the old one fades out
    const preload = new Promise((resolve) => {
      const img = new Image()
      img.onload = img.onerror = () => resolve()
      img.src = imageFor(topic.image).src
      setTimeout(resolve, 1500) // never wait forever
    })
    const wait = new Promise((r) => setTimeout(r, OUT_MS))
    Promise.all([preload, wait]).then(() => {
      if (cancelled) return
      setShown(latest.current) // newest topic, if it changed again meanwhile
      setPhase('in')
    })
    return () => { cancelled = true }
  }, [topic.id, shown.id])

  useEffect(() => {
    if (phase !== 'in') return
    const t = setTimeout(() => setPhase('idle'), 1100)
    return () => clearTimeout(t)
  }, [phase])

  return { shown, phase }
}

/**
 * @module frontend/src/utils
 * @description Shared formatting and chat timing helpers for the frontend.
 */
export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)

export function formatWhen(iso) {
  const d = new Date(iso)
  const now = new Date()
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  if (d.toDateString() === now.toDateString()) return `Today, ${time}`
  if (d.toDateString() === yesterday.toDateString()) return `Yesterday, ${time}`
  return `${d.getDate()} ${d.toLocaleString('en-GB', { month: 'short' })}, ${time}`
}

export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

// ---- timestamps ----
const isValidDate = (d) => d instanceof Date && !Number.isNaN(d.getTime())

// "14:32" - shown under each message.
export function formatClock(iso) {
  const d = new Date(iso)
  if (!isValidDate(d)) return ''
  return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}

// "Saturday 5 December 2026, 14:32:08" - shown when hovering a timestamp.
export function formatFull(iso) {
  const d = new Date(iso)
  if (!isValidDate(d)) return ''
  const date = d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  return `${date}, ${time}`
}

// "Today" / "Yesterday" / "Mon 1 Dec" (adds the year for other years) - day dividers in a conversation.
export function formatDay(iso) {
  const d = new Date(iso)
  if (!isValidDate(d)) return ''
  const now = new Date()
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  if (d.toDateString() === now.toDateString()) return 'Today'
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday'
  const label = d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
  return d.getFullYear() === now.getFullYear() ? label : `${label} ${d.getFullYear()}`
}

export function isSameDay(isoA, isoB) {
  const a = new Date(isoA)
  const b = new Date(isoB)
  return isValidDate(a) && isValidDate(b) && a.toDateString() === b.toDateString()
}

// ---- response timer ----
// The longer the reply, the longer the chatbot "takes" to produce it. Tune these three numbers to taste.
const REPLY_BASE_MS = 600 // minimum "thinking" time, even for a one-word reply
const REPLY_MS_PER_CHAR = 40 // extra time per character of the reply (~25 characters a second)
const REPLY_MAX_MS = 20000 // never make the user wait longer than this

export function replyDelayMs(text = '') {
  return Math.min(REPLY_BASE_MS + text.length * REPLY_MS_PER_CHAR, REPLY_MAX_MS)
}

// "6 s" while writing, "3.2 s" once a reply has arrived.
export function formatWait(ms, { decimals = false } = {}) {
  const seconds = Math.max(0, ms) / 1000
  return `${decimals ? seconds.toFixed(1) : Math.floor(seconds)} s`
}

export function titleFrom(text) {
  const clean = text.trim().replace(/\s+/g, ' ')
  return clean.length > 40 ? clean.slice(0, 40).trimEnd() + '…' : clean
}

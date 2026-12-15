/**
 * @module frontend/src/context/api
 * @description API URL helpers and conversation persistence operations.
 */

// Plain helpers for talking to the backend and shaping its data (no React in here).

export const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '')

export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// Parse API responses consistently and surface server errors to callers.
export async function readResponse(response, fallbackMessage) {
  let data
  try {
    data = await response.json()
  } catch {
    throw new Error(fallbackMessage)
  }

  if (!response.ok) {
    throw new Error(data.error || fallbackMessage)
  }
  return data
}

// Convert MongoDB documents to the IDs and message shape used by the UI.
export function mapConversation(conversation) {
  return {
    ...conversation,
    id: conversation._id,
    messages: (conversation.messages ?? []).map((message) => ({
      ...message,
      id: message._id ?? message.id,
    })),
  }
}

// Some replies come with a picture: the server sends imageUrl ("/pictures/<file>") and imageAlt.
// Only that exact shape is accepted, so a reply can never point the page at another site.
const PICTURE_PATH = /^\/pictures\/[A-Za-z0-9_-]+\.(?:png|jpe?g|gif|webp|avif)$/i
export function pictureFields(data) {
  if (typeof data?.imageUrl !== 'string' || !PICTURE_PATH.test(data.imageUrl)) return {}
  return {
    imageUrl: data.imageUrl,
    imageAlt: typeof data.imageAlt === 'string' && data.imageAlt.trim() ? data.imageAlt : 'Historical image',
  }
}

// Create the conversation ID in advance so the route can open it immediately.
export function getMongoId() {
  const bytes = crypto.getRandomValues(new Uint8Array(12))
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

// Create or update one conversation in the backend.
export async function persistConversation(conversation, create = false) {
  const endpoint = create
    ? `${API_BASE_URL}/api/conversations`
    : `${API_BASE_URL}/api/conversations/${conversation.id}`
  const response = await fetch(endpoint, {
    method: create ? 'POST' : 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({
      id: conversation.id,
      title: conversation.title,
      messages: conversation.messages,
    }),
  })
  await readResponse(response, 'Could not save the conversation.')
}

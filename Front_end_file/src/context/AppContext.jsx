import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { replyDelayMs, titleFrom, uid } from '../utils'

export const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '')

// How often to re-check that the server is reachable, and how long to wait for an answer.
const STATUS_POLL_MS = 15000
const STATUS_TIMEOUT_MS = 5000

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const AppContext = createContext(null)
const STORAGE_KEY = 'converse-prototype-v1'

// Convert MongoDB documents to the IDs and message shape used by the UI.
function mapConversation(conversation) {
  return {
    ...conversation,
    id: conversation._id,
    messages: (conversation.messages ?? []).map((message) => ({
      ...message,
      id: message._id ?? message.id,
    })),
  }
}

const PICTURE_PATH = /^\/pictures\/[A-Za-z0-9_-]+\.(?:png|jpe?g|gif|webp|avif)$/i
function pictureFields(data) {
  if (typeof data?.imageUrl !== 'string' || !PICTURE_PATH.test(data.imageUrl)) return {}
  return {
    imageUrl: data.imageUrl,
    imageAlt: typeof data.imageAlt === 'string' && data.imageAlt.trim() ? data.imageAlt : 'Historical image',
  }
}

// Create the conversation ID in advance so the route can open it immediately.
function getMongoId() {
  const bytes = crypto.getRandomValues(new Uint8Array(12))
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

// Parse API responses consistently and surface server errors to callers.
async function readResponse(response, fallbackMessage) {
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

// Holds shared authentication, conversation, preference, and interface state.
export function AppProvider({ children }) {
  const [saved, setSaved] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY))
      return { textSize: 'standard', ...stored }
    } catch {
      return { textSize: 'standard' }
    }
  })
  const [user, setUser] = useState(null)
  const [conversations, setConversations] = useState([])
  const [authLoading, setAuthLoading] = useState(true)
  const [guestConvo, setGuestConvo] = useState(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [characterOpen, setCharacterOpen] = useState(false)
  const [typingFor, setTypingFor] = useState(null)
  const [typingSince, setTypingSince] = useState(null) // when the message being answered was sent
  const [lastChat, setLastChat] = useState('/')
  const [serverStatus, setServerStatus] = useState('checking') // 'checking' | 'online' | 'offline'

  // Load the signed-in user's conversations from the backend.
  const fetchConversations = useCallback(async () => {
    const response = await fetch(`${API_BASE_URL}/api/conversations`, {
      credentials: 'include',
    })
    const data = await readResponse(response, 'Could not retrieve conversations.')
    if (!Array.isArray(data)) {
      throw new Error('The server returned an invalid conversation list.')
    }
    setConversations(data.map(mapConversation))
  }, [])

  // Create or update one conversation in the backend.
  const persistConversation = useCallback(async (conversation, create = false) => {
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
  }, [])

  // Load conversations before exposing the signed-in state.
  const signIn = useCallback(async (userData) => {
    await fetchConversations()
    setUser(userData)
  }, [fetchConversations])

  // End the server session and clear account-specific UI state.
  const signOut = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/logout`, {
        method: 'POST',
        credentials: 'include',
      })
      if (!response.ok) throw new Error('The server could not end the session.')
    } catch (error) {
      console.error('Sign-out request failed:', error)
    } finally {
      setUser(null)
      setConversations([])
      setGuestConvo(null)
      setDrawerOpen(false)
      setCharacterOpen(false)
      setLastChat('/')
    }
  }, [])

  // Restore the session from the authentication cookie when the app starts.
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
          credentials: 'include',
        })
        if (response.status === 401) return

        const data = await readResponse(response, 'Authentication check failed.')
        if (!data.user?.id || !data.user?.email) {
          throw new Error('The server returned an invalid user.')
        }
        await fetchConversations()
        setUser(data.user)
      } catch (error) {
        console.error('Authentication check failed:', error)
      } finally {
        setAuthLoading(false)
      }
    }

    checkAuth()
  }, [fetchConversations])

  // Server state: any proper answer from the API (even "401 not signed in") means it is up and can respond;
  // no answer, a timeout or a 5xx error means it is down. Re-checked regularly and when the tab/network comes back.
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

  const getConversation = useCallback(
    (id) => conversations.find((conversation) => conversation.id === id) ?? null,
    [conversations],
  )

  // Delete selected conversations remotely, then remove successful deletions locally.
  const deleteConversations = useCallback(async (ids) => {
    const results = await Promise.allSettled(ids.map(async (id) => {
      const response = await fetch(`${API_BASE_URL}/api/conversations/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      if (!response.ok) await readResponse(response, 'Could not delete the conversation.')
      return id
    }))
    const deletedIds = new Set(results
      .filter((result) => result.status === 'fulfilled')
      .map((result) => result.value))
    setConversations((current) => current.filter((conversation) => !deletedIds.has(conversation.id)))
    const failure = results.find((result) => result.status === 'rejected')
    if (failure) throw failure.reason
  }, [])

  // Add a message to either the guest thread or a signed-in conversation.
  const appendMessage = useCallback((id, message) => {
    if (id === 'guest') {
      setGuestConvo((current) => ({
        ...current, // keeps the chat "context" the server sent back
        id: 'guest',
        title: 'Guest conversation',
        messages: [...(current?.messages ?? []), message],
      }))
      return
    }

    setConversations((current) => current.map((conversation) => (
      conversation.id === id
        ? {
            ...conversation,
            updatedAt: new Date().toISOString(),
            messages: [...conversation.messages, message],
          }
        : conversation
    )))
  }, [])

  // Add the user's message, request a reply, and persist signed-in conversations.
  const sendMessage = useCallback((convoId, text) => {
    const userMessage = { id: uid(), role: 'user', text, createdAt: new Date().toISOString() }
    let id = convoId
    let conversation
    let isNew = false

    if (!user) {
      id = 'guest'
      appendMessage(id, userMessage)
    } else {
      const current = conversations.find((item) => item.id === convoId)
      if (current) {
        conversation = {
          ...current,
          updatedAt: new Date().toISOString(),
          messages: [...current.messages, userMessage],
        }
      } else {
        id = getMongoId()
        isNew = true
        conversation = {
          id,
          title: titleFrom(text),
          updatedAt: new Date().toISOString(),
          messages: [userMessage],
        }
      }
      setConversations((current) => (
        isNew
          ? [conversation, ...current]
          : current.map((item) => item.id === id ? conversation : item)
      ))
    }

    const startedAt = Date.now()
    setTypingFor(id)
    setTypingSince(startedAt)

    void (async () => {
      let wasPersisted = false
      try {
        if (conversation) {
          await persistConversation(conversation, isNew)
          wasPersisted = true
        }
      } catch (error) {
        console.error('Could not save the user message:', error)
      }

      let assistantMessage
      let data
      try {
        // Signed-in chats are matched to their saved conversation on the server; guests send their own context.
        const response = await fetch(`${API_BASE_URL}/api/chat`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: text,
            conversationId: id,
            ...(id === 'guest' ? { context: guestConvo?.context ?? null } : {}),
          }),
        })
        data = await readResponse(response, 'Could not get a chat response.')
        if (typeof data.reply !== 'string') {
          throw new Error('The chat response did not include a reply.')
        }
        setServerStatus('online')

        // The longer the reply, the longer it takes to "write": hold it back until that time has passed.
        // (The delay is counted from when the message was sent, so slow network time is not added on top.)
        const remaining = replyDelayMs(data.reply) - (Date.now() - startedAt)
        if (remaining > 0) await wait(remaining)

        assistantMessage = {
          id: uid(),
          role: 'ai',
          text: data.reply,
          createdAt: new Date().toISOString(),
        }
      } catch (error) {
        console.error('Message processing failed:', error)
        // fetch() rejects with a TypeError when the server cannot be reached at all.
        if (error instanceof TypeError) setServerStatus('offline')
        const remaining = replyDelayMs('') - (Date.now() - startedAt)
        if (remaining > 0) await wait(remaining)
        assistantMessage = {
          id: uid(),
          role: 'ai',
          text: data.reply,
          ...pictureFields(data), 
          createdAt: new Date().toISOString(),
        }
      }
      appendMessage(id, assistantMessage)
      // Guests have no saved conversation, so the server hands the context back for the next message.
      if (id === 'guest' && typeof data?.context === 'object') {
        setGuestConvo((current) => ({ ...current, id: 'guest', context: data.context }))
      }

      if (conversation) {
        try {
          await persistConversation({
            ...conversation,
            updatedAt: assistantMessage.createdAt,
            messages: [...conversation.messages, assistantMessage],
          }, isNew && !wasPersisted)
        } catch (error) {
          console.error('Could not save the assistant message:', error)
        }
      }
      setTypingFor((current) => (current === id ? null : current))
      setTypingSince((current) => (current === startedAt ? null : current))
    })()

    return id
  }, [appendMessage, conversations, guestConvo, persistConversation, user])

  const value = useMemo(() => ({
    user,
    authLoading,
    conversations,
    textSize: saved.textSize,
    guestConvo,
    drawerOpen,
    setDrawerOpen,
    characterOpen,
    setCharacterOpen,
    typingFor,
    typingSince,
    serverStatus,
    lastChat,
    setLastChat,
    signIn,
    signOut,
    setTextSize,
    getConversation,
    deleteConversations,
    sendMessage,
  }), [
    user,
    authLoading,
    conversations,
    saved.textSize,
    guestConvo,
    drawerOpen,
    characterOpen,
    typingFor,
    typingSince,
    serverStatus,
    lastChat,
    signIn,
    signOut,
    setTextSize,
    getConversation,
    deleteConversations,
    sendMessage,
  ])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  return useContext(AppContext)
}

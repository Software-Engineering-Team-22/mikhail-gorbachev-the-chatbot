/**
 * @module frontend/src/context/AppContext
 * @description Provides shared authentication and conversation state.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { API_BASE_URL, mapConversation, readResponse } from './api'
import usePreferences from './usePreferences'
import useSendMessage from './useSendMessage'
import useServerStatus from './useServerStatus'

// Other files import API_BASE_URL from here, so keep it available at this path.
export { API_BASE_URL }

const AppContext = createContext(null)

// Holds shared authentication, conversation, preference, and interface state.
// The details live next to this file: api.js (requests + data shaping), useServerStatus.js,
// usePreferences.js and useSendMessage.js (sending a chat message).
export function AppProvider({ children }) {
  const { textSize, setTextSize } = usePreferences()
  const [serverStatus, setServerStatus] = useServerStatus()
  const [user, setUser] = useState(null)
  const [conversations, setConversations] = useState([])
  const [authLoading, setAuthLoading] = useState(true)
  const [guestConvo, setGuestConvo] = useState(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [characterOpen, setCharacterOpen] = useState(false)
  const [typingFor, setTypingFor] = useState(null)
  const [typingSince, setTypingSince] = useState(null) // when the message being answered was sent
  const [lastChat, setLastChat] = useState('/')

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

  const sendMessage = useSendMessage({
    user,
    conversations,
    guestConvo,
    setConversations,
    setGuestConvo,
    setTypingFor,
    setTypingSince,
    setServerStatus,
  })

  const value = useMemo(() => ({
    user,
    authLoading,
    conversations,
    textSize,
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
    textSize,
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

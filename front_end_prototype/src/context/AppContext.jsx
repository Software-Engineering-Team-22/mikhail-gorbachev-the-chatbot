import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { seedConversations } from '../data/seed'
import { titleFrom, uid } from '../utils'

const AppContext = createContext(null)
const STORAGE_KEY = 'converse-prototype-v1'

function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    /* ignore */
  }
  return null
}

export function AppProvider({ children }) {
  // Persisted: the fake account, saved conversations and the text-size preference.
  const [saved, setSaved] = useState(
    () =>
      loadSaved() ?? {
        user: { email: 'you@example.com' },
        conversations: seedConversations(),
        textSize: 'standard',
      },
  )
  // Not persisted: UI state and the signed-out "guest" conversation.
  const [guestConvo, setGuestConvo] = useState(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [characterOpen, setCharacterOpen] = useState(false)
  const [typingFor, setTypingFor] = useState(null)
  const [lastChat, setLastChat] = useState('/')

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved))
    } catch {
      /* ignore */
    }
  }, [saved])

  useEffect(() => {
    document.documentElement.dataset.textSize = saved.textSize
  }, [saved.textSize])

  const user = saved.user
  const conversations = saved.conversations

  // ---- fake auth ----
  const signIn = useCallback((email) => setSaved((s) => ({ ...s, user: { email } })), [])
  const register = signIn
  const signOut = useCallback(() => {
    setSaved((s) => ({ ...s, user: null }))
    setGuestConvo(null)
    setDrawerOpen(false)
    setCharacterOpen(false)
    setLastChat('/')
  }, [])

  const setTextSize = useCallback((textSize) => setSaved((s) => ({ ...s, textSize })), [])

  // ---- conversations ----
  const getConversation = useCallback((id) => conversations.find((c) => c.id === id) ?? null, [conversations])

  const deleteConversations = useCallback(
    (ids) => setSaved((s) => ({ ...s, conversations: s.conversations.filter((c) => !ids.includes(c.id)) })),
    [],
  )

  const appendMessage = useCallback((id, message) => {
    if (id === 'guest') {
      setGuestConvo((c) => ({ id: 'guest', title: 'Guest conversation', messages: [...(c?.messages ?? []), message] }))
      return
    }
    setSaved((s) => ({
      ...s,
      conversations: s.conversations.map((c) =>
        c.id === id ? { ...c, updatedAt: new Date().toISOString(), messages: [...c.messages, message] } : c,
      ),
    }))
  }, [])

  // Sends a user message (creating a conversation if needed) and queues a mock reply.
  // Returns the id of the conversation the message went into.
  const sendMessage = useCallback(
    (convoId, text) => {
      const userMsg = { id: uid(), role: 'user', text }
      let id = convoId
      if (!user) {
        id = 'guest'
        appendMessage('guest', userMsg)
      } else if (!id) {
        id = uid()
        setSaved((s) => ({
          ...s,
          conversations: [
            { id, title: titleFrom(text), updatedAt: new Date().toISOString(), messages: [userMsg] },
            ...s.conversations,
          ],
        }))
      } else {
        appendMessage(id, userMsg)
      }
      setTypingFor(id)
      
      void (async () => {
        try {
          const response = await fetch('http://localhost:5000/api/chat', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ message: text }),
          })

          if (!response.ok) throw new Error(`Chat request failed with status ${response.status}`)

          const data = await response.json()
          if (typeof data.reply !== 'string') throw new Error('Chat response did not include a reply')

          appendMessage(id, {
            id: uid(),
            role: 'ai',
            text: data.reply,
          })
        } catch (error) {
          console.error('Error fetching AI response:', error)
          appendMessage(id, {
            id: uid(),
            role: 'ai',
            text: "Sorry, I couldn't get a response. Please try again.",
          })
        } finally {
          setTypingFor(null)
        }
      })()
      
      return id
    },
    [user, appendMessage],
  )

  const value = useMemo(
    () => ({
      user,
      conversations,
      textSize: saved.textSize,
      guestConvo,
      drawerOpen,
      setDrawerOpen,
      characterOpen,
      setCharacterOpen,
      typingFor,
      lastChat,
      setLastChat,
      signIn,
      register,
      signOut,
      setTextSize,
      getConversation,
      deleteConversations,
      sendMessage,
    }),
    [
      user,
      conversations,
      saved.textSize,
      guestConvo,
      drawerOpen,
      characterOpen,
      typingFor,
      lastChat,
      signIn,
      register,
      signOut,
      setTextSize,
      getConversation,
      deleteConversations,
      sendMessage,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  return useContext(AppContext)
}

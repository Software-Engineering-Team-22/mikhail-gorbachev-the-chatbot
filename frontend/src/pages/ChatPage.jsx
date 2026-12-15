/**
 * @module frontend/src/pages/ChatPage
 * @description Main chat page and guest-welcome experience.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { Avatar } from '../components/Avatar'
import UtilityRail from '../components/UtilityRail'
import ConversationsDrawer from '../components/ConversationsDrawer'
import ChatHeader from '../components/ChatHeader'
import MessageList from '../components/MessageList'
import Composer from '../components/Composer'
import CharacterPanel from '../components/CharacterPanel'
import SurveillanceCamera from '../components/SurveillanceCamera'
import { GuestNav } from '../components/Chrome'

function Welcome({ guest, onHello }) {
  return (
    <div className="welcome">
      <Avatar kind="gorbachev" size={48} />
      <h1>A fresh start, just for you</h1>
      <p>Start a conversation with Gorbachev. A simple hello is all it takes.</p>
      <p className="welcome__meta">
        Gorbachev · AI historical simulation ·{' '}
        {guest ? 'Sign in to save history' : 'Your history is saved to your account'}
      </p>
      <button className="btn btn--primary" onClick={onHello}>
        {guest ? 'New conversation' : 'Say hello'}
      </button>
    </div>
  )
}

export default function ChatPage() {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const {
    user,
    authLoading,
    getConversation,
    guestConvo,
    drawerOpen,
    characterOpen,
    typingFor,
    typingSince,
    sendMessage,
    setLastChat,
  } = useApp()

  const scrollRef = useRef(null)
  const scrollTimer = useRef(null)
  const [scrolling, setScrolling] = useState(false)
  const [cameraOut, setCameraOut] = useState(false) // the "1984" easter egg
  const hideCamera = useCallback(() => setCameraOut(false), [])

  const convo = user ? (id ? getConversation(id) : null) : guestConvo
  const messages = convo?.messages ?? []
  const typing = convo ? typingFor === convo.id : false
  const empty = messages.length === 0

  // remember where "back to conversation" / the message icon should return to
  useEffect(() => {
    if (user) setLastChat(location.pathname)
  }, [user, location.pathname, setLastChat])

  // keep the newest message in view
  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages.length, typing, id])

  // the scroll bar shows while scrolling and fades about a second after you stop
  const handleScroll = () => {
    setScrolling(true)
    clearTimeout(scrollTimer.current)
    scrollTimer.current = setTimeout(() => setScrolling(false), 1000)
  }
  useEffect(() => () => clearTimeout(scrollTimer.current), [])

  // wait for the saved session to be restored, otherwise signed-in users would briefly see the signed-out screen
  if (authLoading) return null

  // a deleted / unknown conversation falls back to a new one
  if (user && id && !convo) return <Navigate to="/" replace />

  const handleSend = (text) => {
    const newId = sendMessage(user ? (id ?? null) : null, text)
    if (user && !id) navigate(`/chat/${newId}`)
  }

  const camera = cameraOut ? <SurveillanceCamera onDone={hideCamera} /> : null

  const scroller = (
    <div className={`scroll${scrolling ? ' scroll--active' : ''}`} ref={scrollRef} onScroll={handleScroll}>
      {empty ? (
        <Welcome guest={!user} onHello={() => handleSend('Hello')} />
      ) : (
        <MessageList messages={messages} typing={typing} typingSince={typingSince} />
      )}
    </div>
  )

  if (!user) {
    return (
      <div className="app app--guest">
        <GuestNav />
        <section className="workspace">
          {scroller}
          <Composer onSend={handleSend} onEasterEgg={() => setCameraOut(true)} disabled={typing} />
        </section>
        {camera}
      </div>
    )
  }

  return (
    <div className="app">
      <UtilityRail />
      {drawerOpen && <ConversationsDrawer />}
      <section className="workspace">
        <ChatHeader title={empty ? 'New conversation' : convo.title} showCharacter={!empty} />
        {scroller}
        <Composer onSend={handleSend} onEasterEgg={() => setCameraOut(true)} disabled={typing} />
      </section>
      {characterOpen && !empty && <CharacterPanel messages={messages} conversationKey={convo?.id ?? 'guest'} />}
      {camera}
    </div>
  )
}

import { useEffect, useRef } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { Avatar } from '../components/Avatar'
import UtilityRail from '../components/UtilityRail'
import ConversationsDrawer from '../components/ConversationsDrawer'
import ChatHeader from '../components/ChatHeader'
import MessageList from '../components/MessageList'
import Composer from '../components/Composer'
import CharacterPanel from '../components/CharacterPanel'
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
  const { user, getConversation, guestConvo, drawerOpen, characterOpen, typingFor, sendMessage, setLastChat } = useApp()

  const scrollRef = useRef(null)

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

  // a deleted / unknown conversation falls back to a new one
  if (user && id && !convo) return <Navigate to="/" replace />

  const handleSend = (text) => {
    const newId = sendMessage(user ? (id ?? null) : null, text)
    if (user && !id) navigate(`/chat/${newId}`)
  }

  const scroller = (
    <div className="scroll" ref={scrollRef}>
      {empty ? (
        <Welcome guest={!user} onHello={() => handleSend('Hello')} />
      ) : (
        <MessageList messages={messages} typing={typing} />
      )}
    </div>
  )

  if (!user) {
    return (
      <div className="app app--guest">
        <GuestNav />
        <section className="workspace">
          {scroller}
          <Composer onSend={handleSend} disabled={typing} />
        </section>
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
        <Composer onSend={handleSend} disabled={typing} />
      </section>
      {characterOpen && !empty && <CharacterPanel />}
    </div>
  )
}

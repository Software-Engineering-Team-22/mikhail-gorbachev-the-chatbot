/**
 * @module frontend/src/components/ChatHeader
 * @description Header controls for chat, history, and character access.
 */
import { useApp } from '../context/AppContext'
import { Avatar } from './Avatar'
import { Chevron } from './Icons'
import ServerStatus from './ServerStatus'

// Conversation title is always shown, centred, at the top of the conversation.
export default function ChatHeader({ title, showCharacter = true }) {
  const { drawerOpen, setDrawerOpen, characterOpen, setCharacterOpen } = useApp()

  return (
    <header className="chat-header">
      <button className="chat-header__btn" onClick={() => setDrawerOpen((o) => !o)} aria-expanded={drawerOpen}>
        Conversations
        {/* points left when the drawer is open (click to close), right when closed (click to open) */}
        <Chevron dir={drawerOpen ? 'left' : 'right'} />
      </button>

      <span className="chat-header__title">{title}</span>

      <div className="chat-header__right">
        <ServerStatus />
        {showCharacter && (
          <button
            className="chat-header__btn chat-header__character"
            onClick={() => setCharacterOpen((o) => !o)}
            aria-expanded={characterOpen}
          >
            <Avatar kind="gorbachev" size={32} />
            Mikhail Gorbachev
            <Chevron dir={characterOpen ? 'right' : 'left'} />
          </button>
        )}
      </div>
    </header>
  )
}

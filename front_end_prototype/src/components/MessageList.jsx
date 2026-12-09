import { forwardRef } from 'react'
import { Avatar } from './Avatar'
import { API_BASE_URL } from '../context/AppContext'

function Message({ message }) {
  if (message.role === 'user') {
    return (
      <div className="msg msg--user">
        <div className="bubble bubble--user">
          <p>{message.text}</p>
        </div>
        <Avatar kind="user" size={32} />
      </div>
    )
  }
  return (
    <div className="msg msg--ai">
      <Avatar kind="gorbachev" size={32} />
      <div className="bubble bubble--ai">
        {message.imageUrl && (
          <img
            className="message__picture"
            src={`${API_BASE_URL}${message.imageUrl}`}
            alt={message.imageAlt || 'Historical image'}
            loading="lazy"
          />
        )}
        <p>{message.text}</p>
      </div>
    </div>
  )
}

const MessageList = forwardRef(function MessageList({ title, messages, typing }, titleRef) {
  return (
    <div className="column column--messages">
      {title && (
        <p className="convo-title" ref={titleRef}>
          {title}
        </p>
      )}
      {messages.map((m) => (
        <Message key={m.id} message={m} />
      ))}
      {typing && (
        <div className="msg msg--ai" aria-live="polite" aria-label="Gorbachev is typing">
          <Avatar kind="gorbachev" size={32} />
          <div className="bubble bubble--ai bubble--typing">
            <span />
            <span />
            <span />
          </div>
        </div>
      )}
    </div>
  )
})

export default MessageList

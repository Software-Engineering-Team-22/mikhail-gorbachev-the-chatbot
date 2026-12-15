/**
 * @module frontend/src/components/MessageList
 * @description Renders chat messages, separators, timestamps, and typing state.
 */
import { useEffect, useState } from 'react'
import { Avatar } from './Avatar'
import MessagePicture from './MessagePicture'
import { formatClock, formatDay, formatFull, formatWait, isSameDay } from '../utils'

// "14:32" under a message. Hover it for the full date. AI replies also show how long they took.
function Meta({ message, responseMs }) {
  const clock = formatClock(message.createdAt)
  if (!clock && !responseMs) return null
  return (
    <p className="msg__meta">
      {clock && (
        <time dateTime={message.createdAt} title={formatFull(message.createdAt)}>
          {clock}
        </time>
      )}
      {responseMs > 0 && (
        <span className="msg__took" title="How long the reply took to write">
          {' '}· {formatWait(responseMs, { decimals: true })}
        </span>
      )}
    </p>
  )
}

function Message({ message, responseMs, isLast }) {
  if (message.role === 'user') {
    return (
      <div className="msg msg--user">
        <div className="msg__row">
          <div className="bubble bubble--user">
            <p>{message.text}</p>
          </div>
          <Avatar kind="user" size={32} />
        </div>
        <Meta message={message} />
      </div>
    )
  }
  return (
    <div className="msg msg--ai">
      <div className="msg__row">
        <Avatar kind="gorbachev" size={32} />
        <div className="bubble bubble--ai">
          <p>{message.text}</p>
          {message.imageUrl && (
            <MessagePicture key={message.imageUrl} url={message.imageUrl} alt={message.imageAlt} keepInView={isLast} />
          )}
        </div>
      </div>
      <Meta message={message} responseMs={responseMs} />
    </div>
  )
}

// "Today" / "Yesterday" / "Mon 1 Dec" divider, shown when the day changes.
function DaySeparator({ iso }) {
  return (
    <div className="day-sep" role="separator">
      <span>{formatDay(iso)}</span>
    </div>
  )
}

// Spinner + "Writing… · 6 s": counts up from the moment the message was sent.
function WritingIndicator({ since }) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    setNow(Date.now())
    const timer = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(timer)
  }, [since])

  return (
    <div className="writing" role="status" aria-live="polite">
      <span className="writing__spinner" aria-hidden="true" />
      <span>
        Writing… · {formatWait(now - (since ?? now))}
      </span>
    </div>
  )
}

// A reply's response time is the gap between the question and the answer, so it is
// still available after a reload (both timestamps are saved with the conversation).
function responseTime(messages, index) {
  const message = messages[index]
  const previous = messages[index - 1]
  if (message.role !== 'ai' || previous?.role !== 'user') return 0
  const ms = new Date(message.createdAt) - new Date(previous.createdAt)
  return Number.isFinite(ms) && ms > 0 && ms < 10 * 60 * 1000 ? ms : 0
}

export default function MessageList({ messages, typing, typingSince }) {
  return (
    <div className="column column--messages">
      {messages.map((m, i) => {
        const startsNewDay = m.createdAt && (i === 0 || !isSameDay(messages[i - 1].createdAt, m.createdAt))
        return (
          <div className="msg-group" key={m.id}>
            {startsNewDay && <DaySeparator iso={m.createdAt} />}
            <Message message={m} responseMs={responseTime(messages, i)} isLast={i === messages.length - 1} />
          </div>
        )
      })}
      {typing && <WritingIndicator since={typingSince} />}
    </div>
  )
}

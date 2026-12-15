/**
 * @module frontend/src/components/Composer
 * @description Chat message input and send controls.
 */
import { useEffect, useRef, useState } from 'react'
import { KremlinIcon } from './Icons'
import { isOrwellCode } from '../easterEggs'

export default function Composer({ onSend, onEasterEgg, disabled }) {
  const [text, setText] = useState('')
  const ref = useRef(null)
  const canSend = text.trim().length > 0 && !disabled

  useEffect(() => {
    const el = ref.current
    if (!el) return
    // grow with the text up to 140px; only show the textarea's own scroll bar once it is really full
    el.style.height = 'auto'
    const border = el.offsetHeight - el.clientHeight
    const wanted = el.scrollHeight + border
    el.style.height = Math.min(wanted, 140) + 'px'
    el.style.overflowY = wanted > 140 ? 'auto' : 'hidden'
  }, [text])

  const submit = (e) => {
    e?.preventDefault()
    if (!canSend) return
    // hidden phrases stay in the browser: nothing is sent and nothing is added to the conversation
    if (isOrwellCode(text)) {
      onEasterEgg?.()
      setText('')
      return
    }
    onSend(text.trim())
    setText('')
  }

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) submit(e)
  }

  return (
    <div className="composer">
      <div className="column">
        <form className="composer__row" onSubmit={submit}>
          <textarea
            ref={ref}
            rows={1}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Type a message in your own words…"
            aria-label="Message"
          />
          <button
            type="submit"
            className="composer__send"
            disabled={!canSend}
            aria-label="Send"
            title={canSend ? 'Send' : 'Type a message to send'}
          >
            <KremlinIcon height={40} />
          </button>
        </form>
        <p className="composer__note">All responses are AI-generated and fictional. Check important information.</p>
      </div>
    </div>
  )
}

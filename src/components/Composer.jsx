import { useEffect, useRef, useState } from 'react'

export default function Composer({ onSend, disabled }) {
  const [text, setText] = useState('')
  const ref = useRef(null)
  const canSend = text.trim().length > 0 && !disabled

  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 140) + 'px'
  }, [text])

  const submit = (e) => {
    e?.preventDefault()
    if (!canSend) return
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
            ↑
          </button>
        </form>
        <p className="composer__note">All responses are AI-generated and fictional. Check important information.</p>
      </div>
    </div>
  )
}

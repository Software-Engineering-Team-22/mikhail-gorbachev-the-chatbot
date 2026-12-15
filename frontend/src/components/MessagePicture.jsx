/**
 * @module frontend/src/components/MessagePicture
 * @description Displays an image attached to a chat response.
 */
import { useRef, useState } from 'react'
import { API_BASE_URL } from '../context/AppContext'

// A picture that belongs to one AI reply. Pictures are static files on the backend (/pictures/<file>).
//  - loading: a fixed-size placeholder is shown, so the chat does not jump when the picture arrives
//  - loaded: natural aspect ratio is kept, never wider than the bubble and never taller than 320 px
//  - failed: a quiet note replaces the broken-image icon; the message text is untouched
export default function MessagePicture({ url, alt, keepInView = false }) {
  const [status, setStatus] = useState('loading') // 'loading' | 'ready' | 'failed'
  const ref = useRef(null)

  const onLoad = () => {
    setStatus('ready')
    // the picture grows the newest message after it was scrolled into view: keep it visible
    if (keepInView) ref.current?.scrollIntoView({ block: 'nearest' })
  }

  if (status === 'failed') {
    return <p className="msg-picture msg-picture--failed" role="img" aria-label={alt}>Picture unavailable</p>
  }
  return (
    <figure className={`msg-picture${status === 'loading' ? ' msg-picture--loading' : ''}`} ref={ref}>
      <img src={`${API_BASE_URL}${url}`} alt={alt} loading="lazy" decoding="async" onLoad={onLoad} onError={() => setStatus('failed')} />
    </figure>
  )
}

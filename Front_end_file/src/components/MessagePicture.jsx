import { useRef, useState } from 'react'
import { API_BASE_URL } from '../context/AppContext'


export default function MessagePicture({ url, alt, keepInView = false }) {
  const [status, setStatus] = useState('loading') 
  const ref = useRef(null)

  const onLoad = () => {
    setStatus('ready')
    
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

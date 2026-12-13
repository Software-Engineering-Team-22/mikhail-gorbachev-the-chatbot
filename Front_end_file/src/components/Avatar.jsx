import { useState } from 'react'
import { PersonIcon } from './Icons'

const SOURCES = {
  gorbachev: '/images/gorbachev.jpg',
  user: '/images/user.png',
}

// Shows the real picture from /public/images when it exists, otherwise a stock person icon.
export function Avatar({ kind = 'user', size = 32 }) {
  const [failed, setFailed] = useState(false)
  const style = { width: size, height: size }

  if (failed) {
    return (
      <span className={`avatar avatar--${kind}`} style={style} aria-hidden="true">
        <PersonIcon size={Math.round(size * 0.6)} />
      </span>
    )
  }
  return <img className="avatar" src={SOURCES[kind]} alt="" style={style} onError={() => setFailed(true)} />
}

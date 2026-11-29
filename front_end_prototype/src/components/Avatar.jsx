import { useState } from 'react'

const SOURCES = {
  gorbachev: '/images/gorbachev.jpg',
  user: '/images/user.png',
}

// Shows the real image from /public/images when it exists, otherwise a CSS placeholder.
export function Avatar({ kind = 'user', size = 32 }) {
  const [failed, setFailed] = useState(false)
  const style = { width: size, height: size }

  if (failed) {
    return (
      <span className={`avatar avatar--${kind}`} style={{ ...style, fontSize: size * 0.34 }} aria-hidden="true">
        {kind === 'gorbachev' ? 'MG' : ''}
      </span>
    )
  }
  return <img className="avatar" src={SOURCES[kind]} alt="" style={style} onError={() => setFailed(true)} />
}

export function Portrait() {
  const [failed, setFailed] = useState(false)
  if (failed) {
    return (
      <div className="portrait portrait--placeholder" aria-hidden="true">
        MG
      </div>
    )
  }
  return (
    <img className="portrait" src={SOURCES.gorbachev} alt="Mikhail Gorbachev" onError={() => setFailed(true)} />
  )
}

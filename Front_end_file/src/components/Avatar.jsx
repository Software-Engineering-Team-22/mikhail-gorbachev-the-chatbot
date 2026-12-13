import { useState } from 'react'
import { PersonIcon } from './Icons'

const BASE = import.meta.env.BASE_URL
const SOURCES = {
  gorbachev: `${BASE}images/gorbachev.jpg`,
  user: `${BASE}images/user.png`,
}

const store = new Map() // src -> { status, tries }
const listeners = new Set()
const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn) }
const read = (src) => store.get(src) ?? { status: 'pending', tries: 0 }
const write = (src, next) => { store.set(src, next); listeners.forEach((fn) => fn()) }

const entry = useSyncExternalStore(subscribe, () => store.get(base) ?? PENDING)
const onLoad = () => write(base, { status: 'ok', tries })
const onError = () => {
  const current = read(base)
  if (current.status === 'ok') return
  write(base, current.tries < 1 ? { status: 'pending', tries: current.tries + 1 } : { status: 'missing', tries: current.tries })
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

import { useState } from 'react'
import { PersonIcon } from './Icons'

const store = new Map() 
const listeners = new Set()
const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn) }
const read = (src) => store.get(src) ?? { status: 'pending', tries: 0 }
const write = (src, next) => {
  store.set(src, next)
  listeners.forEach((fn) => fn())
}


export function Avatar({ kind = 'user', size = 32 }) {
  const base = SOURCES[kind]
  const entry = useSyncExternalStore(subscribe, () => store.get(base) ?? PENDING)
  const { status, tries } = entry
  const src = tries > 0 ? `${base}?retry=${tries}` : base

  const onLoad = () => write(base, { status: 'ok', tries })
  const onError = () => {
    const current = read(base)
    if (current.status === 'ok') return // a late error for an old attempt
    write(base, current.tries < 1 ? { status: 'pending', tries: current.tries + 1 } : { status: 'missing', tries: current.tries })
  }
  
  return (
    <span className={`avatar avatar--${kind}`} style={{ width: size, height: size }}>
      {status !== 'ok' && <PersonIcon size={Math.round(size * 0.6)} />}
      {status !== 'missing' && (
        <img
          className={`avatar__img${status === 'ok' ? ' avatar__img--ready' : ''}`}
          src={src}
          alt=""
          width={size}
          height={size}
          decoding="async"
          onLoad={onLoad}
          onError={onError}
        />
      )}
    </span>
  )
}

const PENDING = { status: 'pending', tries: 0 }

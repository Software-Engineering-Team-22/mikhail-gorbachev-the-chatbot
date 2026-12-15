/**
 * @module frontend/src/components/Avatar
 * @description Image-backed or fallback user and character avatars.
 */
import { useSyncExternalStore } from 'react'
import { PersonIcon } from './Icons'

// Paths go through BASE_URL so they also work when the app is served from a sub-folder.
const BASE = import.meta.env.BASE_URL
const SOURCES = {
  gorbachev: `${BASE}images/gorbachev.jpg`,
  user: `${BASE}images/user.png`,
}

// One shared record per picture, so every avatar on the page agrees about it:
//   'pending'  not known yet      -> stock icon is shown, picture is loading
//   'ok'       loaded             -> picture is shown
//   'missing'  failed twice       -> stock icon stays (and no more requests are made)
// Before this, each avatar kept its own "failed" flag: one dropped request left that single
// message without a picture for good, and a missing file was requested again for every message.
const store = new Map() // src -> { status, tries }
const listeners = new Set()
const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn) }
const read = (src) => store.get(src) ?? { status: 'pending', tries: 0 }
const write = (src, next) => {
  store.set(src, next)
  listeners.forEach((fn) => fn())
}

// Shows the real picture from /public/images when it exists, otherwise a stock person icon.
// The circle has a fixed size, so nothing moves while the picture loads or if it fails.
export function Avatar({ kind = 'user', size = 32 }) {
  const base = SOURCES[kind]
  const entry = useSyncExternalStore(subscribe, () => store.get(base) ?? PENDING)
  const { status, tries } = entry
  // a second attempt gets a different URL so the browser does not reuse the failed response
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

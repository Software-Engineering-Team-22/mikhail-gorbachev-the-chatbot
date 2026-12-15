/**
 * @module frontend/src/components/ServerStatus
 * @description Displays current backend connection status.
 */
import { useApp } from '../context/AppContext'

const STATES = {
  online: { label: 'Online', hint: 'Gorbachev is online and can respond' },
  checking: { label: 'Checking…', hint: 'Checking the connection to the server' },
  offline: { label: 'Offline', hint: "Can't reach the server, so Gorbachev can't respond right now" },
}

// Small status icon: green dot = server reachable, amber = checking, red = offline.
export default function ServerStatus() {
  const { serverStatus } = useApp()
  const state = STATES[serverStatus] ? serverStatus : 'checking'
  const { label, hint } = STATES[state]

  return (
    <span className={`server-status server-status--${state}`} role="status" title={hint} aria-label={hint}>
      <span className="server-status__dot" aria-hidden="true" />
      <span className="server-status__label">{label}</span>
    </span>
  )
}

const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }

export function SidebarIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true" {...base}>
      <rect x="4" y="5" width="20" height="18" rx="3" />
      <path d="M10.5 5v18" />
      <path d="M15 11l3 3-3 3" />
    </svg>
  )
}

export function MessageIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true" {...base}>
      <path d="M5 8a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-8l-5 4v-4H8a3 3 0 0 1-3-3z" />
    </svg>
  )
}

const ROTATE = { down: 0, left: 90, up: 180, right: -90 }

export function Chevron({ dir = 'down' }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      aria-hidden="true"
      style={{ transform: `rotate(${ROTATE[dir]}deg)`, transition: 'transform 0.15s' }}
      {...base}
    >
      <path d="M5 7l4 4 4-4" />
    </svg>
  )
}

export function SearchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" {...base}>
      <circle cx="9" cy="9" r="5.5" />
      <path d="M13.5 13.5L17 17" />
    </svg>
  )
}

export function PlusIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" {...base}>
      <path d="M9 3.5v11M3.5 9h11" />
    </svg>
  )
}

export function CheckMark() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" {...base} strokeWidth={2}>
      <path d="M3 7.5l3 3 5-6" />
    </svg>
  )
}

export function MinusMark() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" {...base} strokeWidth={2}>
      <path d="M3.5 7h7" />
    </svg>
  )
}

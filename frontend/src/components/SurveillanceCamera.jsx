/**
 * @module frontend/src/components/SurveillanceCamera
 * @description Animated 1984 Easter egg surveillance camera.
 */
import { useEffect } from 'react'

// How long to wait before giving up on the animation-end event (the animation itself lasts 5.4 s).
const FAILSAFE_MS = 8000

// A retro CCTV camera on a wall bracket. It pops out of the bottom-right corner of the screen,
// looks around, then slips back out of sight. Purely decorative, so it ignores the mouse and screen readers.
export default function SurveillanceCamera({ onDone }) {
  useEffect(() => {
    const timer = setTimeout(onDone, FAILSAFE_MS)
    return () => clearTimeout(timer)
  }, [onDone])

  const handleEnd = (e) => {
    if (e.target === e.currentTarget) onDone()
  }

  return (
    <div className="cam" aria-hidden="true" onAnimationEnd={handleEnd}>
      <svg viewBox="0 0 260 220" className="cam__svg" focusable="false">
        <defs>
          <linearGradient id="cam-body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#efe8d5" />
            <stop offset="0.45" stopColor="#d6cdb7" />
            <stop offset="1" stopColor="#a69e88" />
          </linearGradient>
          <linearGradient id="cam-metal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#74786d" />
            <stop offset="1" stopColor="#363934" />
          </linearGradient>
          <radialGradient id="cam-lens" cx="0.35" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#7aa0b8" />
            <stop offset="0.35" stopColor="#243845" />
            <stop offset="1" stopColor="#0a1118" />
          </radialGradient>
          <radialGradient id="cam-led-glow">
            <stop offset="0" stopColor="#ff5a4a" stopOpacity="0.85" />
            <stop offset="1" stopColor="#ff5a4a" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* bracket: comes in from beyond the corner */}
        <path d="M172 122 L254 210" stroke="url(#cam-metal)" strokeWidth="19" strokeLinecap="round" fill="none" />
        <path d="M166 117 L248 205" stroke="rgba(255,255,255,0.16)" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M206 152 l11 -10" stroke="#2c2e2a" strokeWidth="23" strokeLinecap="butt" fill="none" />

        {/* the camera swings on the joint */}
        <g className="cam__head">
          <g className="cam__tremor">
            <rect x="164" y="102" width="16" height="22" rx="3" fill="#4a4d46" />
            <path d="M212 88 q16 0 20 14 t-6 26" stroke="#2f322d" strokeWidth="5" fill="none" strokeLinecap="round" />
            <rect x="198" y="76" width="14" height="24" rx="4" fill="#8e8874" />

            <rect x="62" y="64" width="142" height="46" rx="9" fill="url(#cam-body)" stroke="rgba(60,55,40,0.35)" />
            <rect x="68" y="67" width="130" height="5" rx="2.5" fill="rgba(255,255,255,0.55)" />
            <rect x="104" y="80" width="62" height="16" rx="2" fill="#bcb49d" />
            <path d="M110 85h28M110 90h40" stroke="#6f6a58" strokeWidth="1.6" />
            <circle cx="72" cy="101" r="2.2" fill="#8d8570" />
            <circle cx="194" cy="101" r="2.2" fill="#8d8570" />

            <rect x="40" y="55" width="162" height="11" rx="4" fill="#6a7064" />
            <rect x="45" y="57" width="150" height="2" rx="1" fill="rgba(255,255,255,0.25)" />

            <rect x="44" y="72" width="24" height="34" rx="7" fill="#454a41" />
            <g className="cam__lens">
              <ellipse cx="45" cy="89" rx="8" ry="16" fill="#14181a" />
              <ellipse cx="45" cy="89" rx="5.5" ry="12" fill="url(#cam-lens)" />
              <ellipse cx="43" cy="83" rx="1.8" ry="4.2" fill="#fff" opacity="0.65" />
            </g>

            <circle cx="82" cy="83" r="5" fill="#3b2c28" />
            <g className="cam__led">
              <circle cx="82" cy="83" r="11" fill="url(#cam-led-glow)" />
              <circle cx="82" cy="83" r="3.2" fill="#ff4a3c" />
            </g>
          </g>
        </g>

        <circle cx="172" cy="122" r="15" fill="#3b3e39" />
        <circle cx="172" cy="122" r="9" fill="#757a6f" />
        <circle cx="172" cy="122" r="3.2" fill="#2b2d29" />
      </svg>
    </div>
  )
}

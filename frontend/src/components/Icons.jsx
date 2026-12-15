/**
 * @module frontend/src/components/Icons
 * @description Reusable SVG icon components.
 */
const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }

export function MessageIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true" {...base}>
      <path d="M5 8a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-8l-5 4v-4H8a3 3 0 0 1-3-3z" />
    </svg>
  )
}

// Stock "person" icon used when there is no profile picture.
export function PersonIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <circle cx="12" cy="8" r="4.2" />
      <path d="M3.5 22c0-4.9 3.8-8 8.5-8s8.5 3.1 8.5 8z" />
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

// ---------------------------------------------------------------------------
// Moscow cathedral silhouette used inside the send button (traced from the supplied image).
// Everything is one colour (currentColor). Windows, arches and dome stripes are cut out with masks, and the
// two small domes at the front get a thin gap around them so they stay readable against the buildings behind.
// ---------------------------------------------------------------------------

// An onion dome: tip at (cx, top), widest (half-width w) about 60% of the way down, narrow neck at the bottom.
const onion = (cx, top, w, h) => {
  const y = (f) => +(top + h * f).toFixed(1)
  const x = (f) => +(cx + w * f).toFixed(1)
  return (
    `M${cx} ${top}` +
    `C${x(0.12)} ${y(0.22)} ${x(1)} ${y(0.3)} ${x(1)} ${y(0.62)}` +
    `C${x(1)} ${y(0.86)} ${x(0.5)} ${y(0.97)} ${x(0.4)} ${y(1)}` +
    `L${x(-0.4)} ${y(1)}` +
    `C${x(-0.5)} ${y(0.97)} ${x(-1)} ${y(0.86)} ${x(-1)} ${y(0.62)}` +
    `C${x(-1)} ${y(0.3)} ${x(-0.12)} ${y(0.22)} ${cx} ${top}Z`
  )
}

// Orthodox cross standing on a dome tip: [centre x, top y, height]
const crossPath = ([cx, top, h]) => `M${cx} ${top}V${top + h}M${cx - 11} ${+(top + h * 0.3).toFixed(1)}H${cx + 11}`

// [centre x, tip y, half width, height]
const BACK_DOMES = [
  [170, 285, 38, 82], // left, striped
  [260, 245, 42, 88], // blue, striped
  [450, 262, 38, 88], // right, striped
  [338, 82, 14, 38], // finial on the tall tower
]
const FRONT_DOMES = [
  [201, 362, 22, 52], // small dark dome, left
  [400, 337, 33, 64], // small lattice dome, right
]
const FRONT_BODIES = [
  [182, 412, 40, 80],
  [372, 398, 58, 60],
]
const BACK_CROSSES = [
  [170, 243, 40],
  [260, 203, 40],
  [450, 223, 40],
  [338, 51, 34],
]
const FRONT_CROSSES = [
  [201, 336, 28],
  [400, 309, 30],
]

const ARCHES = Array.from({ length: 11 }, (_, i) => 137 + i * 32.6)

export function KremlinIcon({ height = 40 }) {
  return (
    <svg
      className="kremlin-icon"
      viewBox="125 46 375 532"
      height={height}
      width={(height * 375) / 532}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {/* cut-outs for everything behind: windows, arches, stripes, plus a gap around the front domes */}
        <mask id="kremlin-back" maskUnits="userSpaceOnUse" x="125" y="46" width="375" height="532">
          <rect x="125" y="46" width="375" height="532" fill="#fff" />
          {/* gap around the front domes */}
          <g fill="#000" stroke="#000" strokeWidth="9" strokeLinejoin="round">
            {FRONT_DOMES.map(([cx, top, w, h]) => (
              <path key={cx} d={onion(cx, top, w, h)} />
            ))}
            {FRONT_BODIES.map(([x, y, w, h]) => (
              <rect key={x} x={x} y={y} width={w} height={h} />
            ))}
          </g>
          <g fill="none" stroke="#000" strokeWidth="17" strokeLinecap="round">
            {FRONT_CROSSES.map((c) => (
              <path key={c[0]} d={crossPath(c)} />
            ))}
          </g>
          {/* the gap must not cut into the wall at the foot */}
          <rect x="125" y="490" width="375" height="88" fill="#fff" />
          <g fill="#000">
            {ARCHES.map((x) => (
              <path key={x} d={`M${x} 530V513a11 11 0 0 1 22 0V530Z`} />
            ))}
            <rect x="125" y="535" width="375" height="4" />
            <rect x="125" y="555" width="375" height="3" />
            <rect x="306" y="278" width="9" height="30" rx="4" />
            <rect x="333" y="278" width="9" height="30" rx="4" />
            <rect x="360" y="278" width="9" height="30" rx="4" />
            <rect x="296" y="336" width="84" height="4" />
            <rect x="304" y="396" width="9" height="34" rx="4" />
            <rect x="333" y="444" width="10" height="40" rx="5" />
            <rect x="154" y="426" width="7" height="38" rx="3" />
            <rect x="238" y="400" width="8" height="42" rx="4" />
            <rect x="274" y="400" width="8" height="42" rx="4" />
            <rect x="234" y="452" width="8" height="30" rx="4" />
            <rect x="278" y="452" width="8" height="30" rx="4" />
            <rect x="447" y="414" width="7" height="38" rx="3" />
            <rect x="468" y="414" width="7" height="38" rx="3" />
          </g>
          <g fill="none" stroke="#000" strokeWidth="6" strokeLinecap="round">
            <path d="M260 252V324" />
            <path d="M250 258C238 278 236 302 244 322" />
            <path d="M270 258C282 278 284 302 276 322" />
            <path d="M166 296C154 312 154 336 164 356" />
            <path d="M178 296C190 312 190 336 180 356" />
            <path d="M446 272C434 292 434 318 444 342" />
            <path d="M458 272C470 292 470 318 460 342" />
          </g>
        </mask>

        {/* cut-outs on the front domes */}
        <mask id="kremlin-front" maskUnits="userSpaceOnUse" x="125" y="46" width="375" height="532">
          <rect x="125" y="46" width="375" height="532" fill="#fff" />
          <g fill="none" stroke="#000" strokeWidth="6" strokeLinecap="round">
            <path d="M382 360L418 390M418 360L382 390" />
            <path d="M201 372V398" />
          </g>
          <rect x="389" y="410" width="8" height="28" rx="4" fill="#000" />
        </mask>
      </defs>

      {/* everything behind */}
      <g fill="currentColor" mask="url(#kremlin-back)">
        <path d="M338 112L381 266H295Z" />
        <rect x="289" y="262" width="98" height="12" />
        <rect x="296" y="272" width="84" height="220" />
        <rect x="148" y="364" width="46" height="46" />
        <rect x="138" y="408" width="58" height="84" />
        <rect x="227" y="330" width="72" height="52" />
        <rect x="217" y="380" width="82" height="112" />
        <rect x="368" y="452" width="72" height="40" />
        <rect x="420" y="348" width="62" height="52" />
        <rect x="417" y="398" width="74" height="94" />
        {BACK_DOMES.map(([cx, top, w, h]) => (
          <path key={cx} d={onion(cx, top, w, h)} />
        ))}
        <rect x="128" y="490" width="370" height="85" />
      </g>

      {/* the two small domes in front */}
      <g fill="currentColor" mask="url(#kremlin-front)">
        {FRONT_BODIES.map(([x, y, w, h]) => (
          <rect key={x} x={x} y={y} width={w} height={h} />
        ))}
        {FRONT_DOMES.map(([cx, top, w, h]) => (
          <path key={cx} d={onion(cx, top, w, h)} />
        ))}
      </g>

      {/* crosses */}
      <g stroke="currentColor" strokeWidth="9" strokeLinecap="round" fill="none">
        {[...BACK_CROSSES, ...FRONT_CROSSES].map((c) => (
          <path key={c[0]} d={crossPath(c)} />
        ))}
      </g>
    </svg>
  )
}

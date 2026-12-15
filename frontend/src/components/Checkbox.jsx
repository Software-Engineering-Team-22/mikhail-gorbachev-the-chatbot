/**
 * @module frontend/src/components/Checkbox
 * @description Accessible tri-state checkbox control.
 */
import { CheckMark, MinusMark } from './Icons'

// state: 'checked' | 'mixed' | 'unchecked'
export default function Checkbox({ state, onChange, label }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={state === 'mixed' ? 'mixed' : state === 'checked'}
      aria-label={label}
      className={`checkbox checkbox--${state}`}
      onClick={onChange}
    >
      {state === 'checked' && <CheckMark />}
      {state === 'mixed' && <MinusMark />}
    </button>
  )
}

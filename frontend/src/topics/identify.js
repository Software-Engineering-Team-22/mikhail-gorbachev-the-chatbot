/**
 * @module frontend/src/topics/identify
 * @description Scores messages and selects conversation topics.
 */
import { TOPICS, DEFAULT_TOPIC } from './topics'

// Pure functions: no React, easy to test.

const norm = (s) =>
  ` ${String(s ?? '').toLowerCase().replace(/[^a-z0-9À-ɏ\s]/g, ' ').replace(/\s+/g, ' ').trim()} `

// Precompile every keyword once: ' cold war ' matches on word boundaries.
const COMPILED = TOPICS.map((t) => ({
  topic: t,
  terms: Object.entries(t.keywords).map(([k, w]) => [` ${norm(k).trim()} `, w]),
}))

const PER_MESSAGE_CAP = 8 // one long message cannot flood the score

// score each topic for ONE message
export function scoreMessage(text) {
  const padded = norm(text)
  const out = new Map()
  for (const { topic, terms } of COMPILED) {
    let s = 0
    for (const [term, w] of terms) if (padded.includes(term)) s += w
    if (s > 0) out.set(topic.id, Math.min(s, PER_MESSAGE_CAP))
  }
  return out
}

export const WINDOW = 8 // messages considered
export const DECAY = 0.7 // each step back counts 70% of the one after it
const WEIGHT = { user: 1.0, ai: 0.6 }
const LATEST_USER_BOOST = 1.5
export const MIN_SCORE = 2.5 // below this: nothing identified
export const SWITCH_MARGIN = 1.25 // a challenger must beat the current topic by 25%

// Score topics over the recent conversation (latest message counts most).
export function scoreConversation(messages) {
  const recent = messages.slice(-WINDOW)
  const totals = new Map()
  let latestUser = -1
  for (let i = recent.length - 1; i >= 0; i--) if (recent[i].role === 'user') { latestUser = i; break }
  recent.forEach((m, i) => {
    const age = recent.length - 1 - i
    let factor = Math.pow(DECAY, age) * (WEIGHT[m.role] ?? 0.6)
    if (i === latestUser) factor *= LATEST_USER_BOOST
    for (const [id, s] of scoreMessage(m.text)) totals.set(id, (totals.get(id) ?? 0) + s * factor)
  })
  return totals
}

const byId = new Map(TOPICS.map((t) => [t.id, t]))
export const topicById = (id) => byId.get(id) ?? DEFAULT_TOPIC

// Decide which topic should be showing. `currentId` gives hysteresis: the
// topic only changes when something else is clearly ahead.
export function chooseTopic(messages, currentId = DEFAULT_TOPIC.id) {
  const totals = scoreConversation(messages)
  let bestId = null
  let best = 0
  for (const [id, s] of totals) if (s > best) { best = s; bestId = id }

  if (!bestId || best < MIN_SCORE) return currentId // nothing identified: keep what is showing
  if (bestId === currentId) return currentId
  const cur = totals.get(currentId) ?? 0
  return best >= cur * SWITCH_MARGIN ? bestId : currentId
}

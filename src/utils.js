export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)

export function formatWhen(iso) {
  const d = new Date(iso)
  const now = new Date()
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  if (d.toDateString() === now.toDateString()) return `Today, ${time}`
  if (d.toDateString() === yesterday.toDateString()) return `Yesterday, ${time}`
  return `${d.getDate()} ${d.toLocaleString('en-GB', { month: 'short' })}, ${time}`
}

export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

//  mock "AI" replies: placeholder text with a varying number of sentences 
const SENTENCES = [
  'Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium.',
  'Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit.',
  'Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet.',
  'Ut enim ad minima veniam, quis nostrum exercitationem ullam corporis suscipit laboriosam.',
  'Quis autem vel eum iure reprehenderit qui in ea voluptate velit esse.',
  'At vero eos et accusamus et iusto odio dignissimos ducimus qui blanditiis praesentium.',
  'Temporibus autem quibusdam et aut officiis debitis aut rerum necessitatibus saepe eveniet.',
  'Itaque earum rerum hic tenetur a sapiente delectus.',
]

export function mockReply(seedText = '') {
  let hash = 0
  for (const ch of seedText) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0
  const count = 1 + (hash % 4) // 1-4 sentences
  const start = hash % SENTENCES.length
  return Array.from({ length: count }, (_, i) => SENTENCES[(start + i) % SENTENCES.length]).join(' ')
}

export function titleFrom(text) {
  const clean = text.trim().replace(/\s+/g, ' ')
  return clean.length > 40 ? clean.slice(0, 40).trimEnd() + '…' : clean
}

// Throwaway stand-in for backend/src/server.js (no MongoDB here). Same routes + response shapes. TEST ONLY.
const http = require('http')
const crypto = require('crypto')
const port = Number(process.env.PORT || 5000)
const users = new Map() // email -> {id,email,password}
const convos = []
const chatLog = []
const oid = () => crypto.randomBytes(12).toString('hex')
const LONG = 'Perestroika and glasnost were attempts to reform a system that could no longer sustain itself. ' +
  'I believed that openness would renew socialism rather than end it, and that people who could speak freely would build something better. ' +
  'History, as you know, had other plans for us, and the speed of events in 1989 surprised everyone, myself included.'
const responses = { hello: 'Hello!', help: 'Of course!', bye: 'Goodbye! Have a great day.', default: 'Testing..' }

// pictures served like backend/pictures (the real server sends imageUrl + imageAlt with some replies)
const fs = require('fs'), path = require('path')
const PICS = { 'what happened at chernobyl': ['/pictures/wide.jpg', 'A wide test picture'], 'who was ronald reagan': ['/pictures/tall.jpg', 'A tall test picture'], 'tell me a joke': ['/pictures/missing.jpg', 'A picture that is not on the server'] }
const picOf = (m) => (PICS[m] ? { imageUrl: PICS[m][0], imageAlt: PICS[m][1] } : {})

const day = (daysAgo, h, m) => { const d = new Date(); d.setDate(d.getDate() - daysAgo); d.setHours(h, m, 0, 0); return d.toISOString() }

http.createServer((req, res) => {
  const origin = req.headers.origin || 'http://localhost:5173'
  res.setHeader('Access-Control-Allow-Origin', origin)
  res.setHeader('Access-Control-Allow-Credentials', 'true')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS')
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end() }
  let body = ''
  req.on('data', (c) => (body += c))
  req.on('end', () => {
    const json = (code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(obj)) }
    const data = body ? JSON.parse(body) : {}
    const cookie = (req.headers.cookie || '').match(/token=([^;]+)/)?.[1]
    const user = cookie && [...users.values()].find((u) => u.id === cookie)
    const url = req.url.split('?')[0]
    if (url.startsWith('/pictures/')) {
      const f = path.join(__dirname, 'pictures', path.basename(url))
      if (!fs.existsSync(f)) { res.writeHead(404); return res.end() }
      res.writeHead(200, { 'Content-Type': 'image/jpeg' }); return res.end(fs.readFileSync(f))
    }

    if (url === '/api/login' && req.method === 'POST') {
      let u = users.get(data.email)
      if (!u) { u = { id: oid(), email: data.email }; users.set(data.email, u)
        // seed an older conversation spanning several days so day dividers and scrolling can be tested
        const messages = []
        for (let i = 0; i < 14; i++) {
          const d = i < 6 ? 2 : i < 10 ? 1 : 0
          // each question/answer pair is a few seconds apart, like real saved data
          const base = new Date(day(d, 9 + Math.floor(i / 2), 5 + i)).getTime()
          const t = new Date(base + (i % 2 ? (4 + i) * 1000 : 0)).toISOString()
          messages.push({ _id: oid(), role: i % 2 ? 'ai' : 'user', text: i % 2 ? LONG.slice(0, 120 + i * 9) : `Question number ${i / 2 + 1} about the end of the Cold War?`, createdAt: t })
        }
        convos.push({ _id: oid(), userId: u.id, title: 'Long history chat', messages, createdAt: messages[0].createdAt, updatedAt: messages.at(-1).createdAt })
      }
      res.setHeader('Set-Cookie', `token=${u.id}; HttpOnly; Path=/; SameSite=Lax`)
      return json(200, { message: 'Login successful', userId: u.id, email: u.email })
    }
    if (url === '/api/logout') { res.setHeader('Set-Cookie', 'token=; Path=/; Max-Age=0'); return json(200, { message: 'ok' }) }
    if (url === '/api/auth/me') return user ? json(200, { user: { id: user.id, email: user.email } }) : json(401, { error: 'Not authenticated' })
    if (url === '/__chat-log') return json(200, chatLog)
    if (url === '/api/chat' && req.method === 'POST') {
      // mirrors backend/src/routes/chat.js: guests send their own context, signed-in chats must exist in the database
      chatLog.push({ ...data, signedIn: Boolean(user) })
      const m = String(data.message || '').toLowerCase().trim()
      const reply = m.includes('long') ? LONG : (responses[m] || responses.default)
      if (data.conversationId === 'guest') return json(200, { reply, ...picOf(m), context: { turns: (data.context?.turns || 0) + 1, lastUpdated: new Date().toISOString() } })
      if (url === '/api/forgot-password') return json(404, { error: 'Not found' }) // not built in the real backend yet
    if (!user) return json(401, { error: 'Not authenticated' })
      if (!convos.find((c) => c._id === data.conversationId && c.userId === user.id)) return json(404, { error: 'Conversation not found.' })
      return json(200, { reply, ...picOf(m) })
    }
    if (!user) return json(401, { error: 'Not authenticated' })
    if (url === '/api/conversations' && req.method === 'GET') return json(200, convos.filter((c) => c.userId === user.id))
    if (url === '/api/conversations' && req.method === 'POST') {
      const c = { _id: data.id || oid(), userId: user.id, title: data.title, messages: data.messages.map((x) => ({ _id: oid(), ...x })), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
      convos.push(c); return json(201, c)
    }
    const m = url.match(/^\/api\/conversations\/(\w+)$/)
    if (m && req.method === 'PUT') { const c = convos.find((x) => x._id === m[1]); if (!c) return json(404, { error: 'nf' }); c.title = data.title; c.messages = data.messages.map((x) => ({ _id: x._id || oid(), ...x })); return json(200, c) }
    if (m && req.method === 'DELETE') { const i = convos.findIndex((x) => x._id === m[1]); if (i >= 0) convos.splice(i, 1); res.writeHead(204); return res.end() }
    json(404, { error: 'not found' })
  })
}).listen(port, () => console.log('mock api on', port))

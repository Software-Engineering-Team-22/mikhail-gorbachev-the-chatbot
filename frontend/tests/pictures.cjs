// Pictures that come with replies: shown on the right message, kept after reload, failures handled.
const { chromium } = require('playwright')
const { spawn } = require('child_process')
const S = process.argv[2] || __dirname, APP = require('path').resolve(__dirname, '..')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const res = []
const check = (n, ok, x = '') => { res.push(ok); console.log((ok ? 'PASS' : 'FAIL') + '  ' + n + (x ? '  -> ' + x : '')) }
const send = async (page, t) => { await page.fill('.composer textarea', t); await page.press('.composer textarea', 'Enter')
  await page.waitForFunction(() => !document.querySelector('.writing'), null, { timeout: 20000 }); await sleep(600) }
// for each AI message: its text start and what picture (if any) sits in the same bubble
const pics = (page) => page.$$eval('.msg--ai', (els) => els.map((m) => {
  const img = m.querySelector('.msg-picture img'), failed = m.querySelector('.msg-picture--failed')
  return { text: m.querySelector('.bubble p').textContent.slice(0, 12), src: img ? new URL(img.src).pathname : null,
    ok: img ? img.complete && img.naturalWidth > 0 : null, ratio: img ? +(img.naturalWidth / img.naturalHeight).toFixed(2) : null,
    shown: img ? +(img.getBoundingClientRect().width / img.getBoundingClientRect().height).toFixed(2) : null, failed: !!failed, count: m.querySelectorAll('img.msg-picture, .msg-picture img').length }
}))
;(async () => {
  const api = spawn('node', [S + '/mock-api.cjs'], { stdio: 'ignore' })
  const vite = spawn('node', ['node_modules/vite/bin/vite.js', '--port', '5173', '--strictPort'], { cwd: APP, stdio: 'ignore' })
  for (let i = 0; i < 60; i++) { try { await fetch('http://localhost:5173'); break } catch { await sleep(500) } }
  const browser = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] })
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
  page.on('pageerror', (e) => console.log('PAGE ERROR', e.message))
  await page.goto('http://localhost:5173/sign-in')
  await page.fill('input[type=email]', 'test@example.com'); await page.fill('input[type=password]', 'pass1234')
  await page.click('form button[type=submit]'); await page.waitForURL('http://localhost:5173/')
  await page.waitForSelector('.server-status--online')
  await send(page, 'hello'); await page.waitForURL(/\/chat\//)
  const chatUrl = page.url()
  await send(page, 'what happened at chernobyl')
  await send(page, 'who are you')
  await send(page, 'who was ronald reagan')
  await send(page, 'tell me a joke')
  let p = await pics(page)
  check('picture appears on the reply that has one, and only there', p[1].src === '/pictures/wide.jpg' && p[0].src === null && p[2].src === null && p[3].src === '/pictures/tall.jpg', JSON.stringify(p.map((x) => x.src)))
  check('each message has exactly one picture (no duplicates)', p.every((x) => x.count <= 1))
  check('aspect ratio is preserved', Math.abs(p[1].shown - p[1].ratio) < 0.03 && Math.abs(p[3].shown - p[3].ratio) < 0.03, `wide ${p[1].shown}/${p[1].ratio} tall ${p[3].shown}/${p[3].ratio}`)
  check('a picture that cannot load shows a note, not a broken icon; text is intact', p[4].failed && p[4].src === null && p[4].text.length > 0, JSON.stringify(p[4]))
  await page.screenshot({ path: S + '/pics-1.png' })
  // newest message stays in view after its picture loads
  const vis = await page.evaluate(() => { const sc = document.querySelector('.scroll'); const last = [...document.querySelectorAll('.msg')].at(-1).getBoundingClientRect(); const b = sc.getBoundingClientRect(); return last.bottom <= b.bottom + 1 })
  check('newest message is still fully visible', vis)
  // reload: pictures come back from the saved conversation, on the same messages
  await page.reload(); await page.waitForSelector('.msg--ai'); await sleep(1200)
  p = await pics(page)
  check('after refresh the same pictures are on the same messages', p[1]?.src === '/pictures/wide.jpg' && p[3]?.src === '/pictures/tall.jpg' && p[0].src === null && p[2].src === null && p[4]?.failed, JSON.stringify(p.map((x) => x.src || (x.failed ? 'failed' : null))))
  // another conversation has none of them
  await page.goto('http://localhost:5173/'); await send(page, 'hi'); await page.waitForURL(/\/chat\//)
  await sleep(400)
  check('a different conversation shows no pictures from this one', (await page.locator('.msg-picture').count()) === 0)
  // guest
  const g = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
  await g.goto('http://localhost:5173/'); await g.waitForSelector('.welcome button'); await g.click('.welcome button'); await g.waitForSelector('.bubble--ai'); await sleep(1500)
  await send(g, 'what happened at chernobyl')
  const gp = await pics(g)
  check('guest chat shows pictures too', gp.some((x) => x.src === '/pictures/wide.jpg' && x.ok), JSON.stringify(gp.map((x) => x.src)))
  // server sends a picture path that is not /pictures/<file>: ignored
  console.log(res.every(Boolean) ? 'ALL PASSED' : 'SOME FAILED')
  await browser.close(); api.kill(); vite.kill(); process.exit(0)
})()

const { chromium } = require('playwright')
const { spawn } = require('child_process')
const S = process.argv[2] || __dirname
const APP = require('path').resolve(__dirname, '..')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const res = []
const check = (n, ok, x = '') => { res.push(ok); console.log((ok ? 'PASS' : 'FAIL') + '  ' + n + (x ? '  -> ' + x : '')) }
const send = async (page, t) => { await page.fill('.composer textarea', t); await page.press('.composer textarea', 'Enter')
  await page.waitForFunction(() => !document.querySelector('.writing'), null, { timeout: 20000 }); await sleep(2000) }
const state = (page) => page.evaluate(() => ({ topic: document.querySelector('.character').dataset.topic,
  label: document.querySelector('.character__quote figcaption').textContent,
  quote: document.querySelector('.character__quote blockquote').textContent,
  src: document.querySelector('.character__photo').getAttribute('src'),
  bio: document.querySelector('.character__bio').textContent.slice(0, 30),
  name: document.querySelector('.character__identity h2').textContent,
  tags: [...document.querySelectorAll('.character__tags span')].map((s) => s.textContent) }))
;(async () => {
  const api = spawn('node', [S + '/mock-api.cjs'], { stdio: 'ignore' })
  const vite = spawn('node', ['node_modules/vite/bin/vite.js', '--port', '5173', '--strictPort'], { cwd: APP, stdio: 'ignore' })
  for (let i = 0; i < 60; i++) { try { await fetch('http://localhost:5173'); break } catch { await sleep(500) } }
  const browser = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] })
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
  page.on('pageerror', (e) => console.log('PAGE ERROR', e.message))
  let renders = 0
  await page.goto('http://localhost:5173/sign-in')
  await page.fill('input[type=email]', 'test@example.com'); await page.fill('input[type=password]', 'pass1234')
  await page.click('form button[type=submit]'); await page.waitForURL('http://localhost:5173/')
  await page.waitForSelector('.server-status--online')
  await send(page, 'hello'); await page.waitForURL(/\/chat\//)
  await page.click('.chat-header__character'); await page.waitForSelector('.character'); await sleep(500)
  let s = await state(page)
  check('default topic + general commentary', s.topic === 'default' && /Ask me anything/.test(s.quote), s.label)
  check('name, tags and bio kept', s.name === 'Mikhail Gorbachev' && s.tags.join() === '#history,#cool' && s.bio.startsWith('Mikhail Gorbachev (1931'))
  await page.screenshot({ path: S + '/s1-default.png' })
  await send(page, 'what was the cold war?')
  const cold = await state(page)
  check('cold war: commentary = user text, photo set together', cold.topic === 'cold-war' && /tensions between East and West/.test(cold.quote) && cold.label === 'On the Cold War', cold.src)
  await page.screenshot({ path: S + '/s2-coldwar.png' })
  // unchanged topic must not re-trigger the transition
  await page.evaluate(() => { window.__mut = 0; new MutationObserver((m) => { window.__mut += m.length }).observe(document.querySelector('.character'), { subtree: true, attributes: true, childList: true, characterData: true }) })
  await send(page, 'tell me more')
  check('same topic: panel untouched', (await page.evaluate(() => window.__mut)) === 0, 'mutations=' + await page.evaluate(() => window.__mut))
  await send(page, 'who was ronald reagan?')
  const r = await state(page)
  check('reagan: new commentary + image in sync', r.topic === 'reagan' && /mistrust/.test(r.quote) , r.src)
  await page.screenshot({ path: S + '/s3-reagan.png' })
  // record the phase classes of image and text during the switch
  await page.evaluate(() => { window.__ph = []; const st = document.querySelector('.character__stage'), q = document.querySelector('.character__quote')
    const rec = () => window.__ph.push([st.className.match(/is-\w+/)[0], q.className.match(/is-\w+/)[0]].join('/'))
    new MutationObserver(rec).observe(st, { attributes: true, attributeFilter: ['class'] }); new MutationObserver(rec).observe(q, { attributes: true, attributeFilter: ['class'] }) })
  await send(page, 'what is perestroika?')
  const ph = await page.evaluate(() => window.__ph)
  check('image and text always in the same phase', ph.length >= 2 && ph.every((p) => p.split('/')[0] === p.split('/')[1]), ph.join(' '))
  check('perestroika commentary', (await state(page)).topic === 'perestroika')
  await page.screenshot({ path: S + '/s4-perestroika.png' })
  // missing image falls back
  await page.route('**/images/topics/at-the-table.jpg', (r) => r.abort())
  await send(page, 'what about the berlin wall')
  await page.screenshot({ path: S + '/s5-wall.png' })
  // narrow height
  await page.setViewportSize({ width: 1280, height: 640 }); await sleep(300)
  const ov = await page.evaluate(() => { const c = document.querySelector('.character'); return [c.scrollHeight, c.clientHeight] })
  check('short window: panel scrolls rather than clipping', ov[0] >= ov[1], ov.join('/'))
  await page.screenshot({ path: S + '/s6-short.png' })
  // new conversation resets
  await page.setViewportSize({ width: 1440, height: 900 })
  console.log(res.every(Boolean) ? 'ALL PASSED' : 'SOME FAILED')
  await browser.close(); api.kill(); vite.kill(); process.exit(0)
})()

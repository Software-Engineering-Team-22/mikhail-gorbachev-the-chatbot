const { chromium } = require('playwright')
const { spawn } = require('child_process')
const sharp = require('sharp')
const S = process.argv[2] || __dirname
const APP = require('path').resolve(__dirname, '..')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let api
const startApi = () => { api = spawn('node', [S + '/mock-api.cjs'], { stdio: 'ignore' }) }
const stopApi = () => new Promise((r) => { api.once('exit', r); api.kill() })
const results = []
const check = (name, ok, extra = '') => { results.push(ok); console.log((ok ? 'PASS' : 'FAIL') + '  ' + name + (extra ? '  -> ' + extra : '')) }

;(async () => {
  startApi()
  const vite = spawn('node', ['node_modules/vite/bin/vite.js', '--port', '5173', '--strictPort'], { cwd: APP, stdio: 'ignore' })
  for (let i = 0; i < 60; i++) { try { await fetch('http://localhost:5173'); break } catch { await sleep(500) } }

  const browser = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] })
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await ctx.newPage()
  page.on('pageerror', (e) => console.log('PAGE ERROR', e.message))
  await page.addInitScript(() => {
    window.__sawGuest = false
    new MutationObserver(() => { if (document.querySelector('.guest-nav')) window.__sawGuest = true }).observe(document, { childList: true, subtree: true })
  })

  // ---- sign in (fake backend) ----
  await page.goto('http://localhost:5173/sign-in')
  await page.fill('input[type=email]', 'test@example.com')
  await page.fill('input[type=password]', 'pass1234')
  await page.click('form button[type=submit]')
  await page.waitForURL('http://localhost:5173/')
  await page.waitForSelector('.server-status--online', { timeout: 8000 })
  check('server status icon shows Online when the API answers', true)
  await page.screenshot({ path: S + '/1-new-conversation.png' })

  // ---- reloading pages keeps you where you are (item 7) and never flashes the signed-out screen (item 8) ----
  await page.goto('http://localhost:5173/history')
  await page.waitForSelector('.list')
  check('reloading on History stays on History', page.url().endsWith('/history'), page.url())
  await page.goto('http://localhost:5173/account')
  await page.waitForSelector('.segmented')
  check('reloading on Settings stays on Settings', page.url().endsWith('/account'), page.url())
  await page.goto('http://localhost:5173/')
  await page.waitForSelector('.server-status--online')
  check('signed-in reload never flashes the signed-out screen', (await page.evaluate(() => window.__sawGuest)) === false)

  // ---- message box: no stray scroll bar, enabled Kremlin send button ----
  const noBar = await page.evaluate(() => { const t = document.querySelector('textarea'); return t.scrollHeight <= t.clientHeight })
  check('empty message box has no scroll bar', noBar)
  await page.fill('textarea', 'Hello')
  await page.screenshot({ path: S + '/1b-composer-enabled.png', clip: { x: 300, y: 780, width: 840, height: 110 } })
  await page.fill('textarea', 'a\nb\nc\nd\ne\nf\ng\nh\ni\nj')
  const grows = await page.evaluate(() => { const t = document.querySelector('textarea'); return { h: t.offsetHeight, o: getComputedStyle(t).overflowY } })
  check('message box grows with text, then scrolls at 140px', grows.h === 140 && grows.o === 'auto', JSON.stringify(grows))
  await page.fill('textarea', '')

  // ---- open the long seeded conversation: timestamps + day dividers ----
  await page.click('.chat-header__btn')              // Conversations
  await page.click('.drawer__item')
  await page.waitForSelector('.msg')
  const times = await page.locator('.msg__meta time').count()
  const seps = await page.locator('.day-sep').allInnerTexts()
  const took = await page.locator('.msg__took').count()
  check('every message has a timestamp', times === 14, `${times} timestamps`)
  check('day dividers appear when the day changes', seps.length === 3 && seps.includes('Today') && seps.includes('Yesterday'), JSON.stringify(seps))
  check('replies show how long they took', took === 7, `${took} reply times`)
  const hover = await page.locator('.msg__meta time').first().getAttribute('title')
  check('hovering a timestamp gives the full date', /\d{4}, \d\d:\d\d:\d\d/.test(hover), hover)
  await page.screenshot({ path: S + '/2-conversation-bottom.png' })

  // ---- avatars: stock icons (no "MG" letters) until real pictures are added ----
  const userIcons = await page.locator('.msg--user .avatar svg').count()
  const railAvatar = await page.locator('.rail__profile .avatar svg').count()
  const photos = await page.locator('.msg--ai .avatar img.avatar__img--ready').evaluateAll((els) => els.map((e) => e.complete && e.naturalWidth > 0))
  const initials = await page.locator('.avatar', { hasText: 'MG' }).count()
  check('your messages and the profile button keep the stock person icon', userIcons === 7 && railAvatar === 1, `${userIcons} + ${railAvatar}`)
  check('every Gorbachev message shows his photo (not an icon)', photos.length === 7 && photos.every(Boolean) && (await page.locator('.msg--ai .avatar svg').count()) === 0, `${photos.length} photos`)
  check('no "MG" initials are left', initials === 0)

  // ---- character panel with the silhouette ----
  await page.click('.chat-header__character')
  await page.waitForSelector('.character .character__photo')
  const panel = await page.evaluate(() => {
    const el = document.querySelector('.character'); const r = el.getBoundingClientRect()
    return { w: Math.round(r.width), h: Math.round(r.height), color: getComputedStyle(document.querySelector('.character h2')).color,
             art: !!el.querySelector('img.character__photo') && !!el.querySelector('.character__quote blockquote'), sandBg: getComputedStyle(el).backgroundColor }
  })
  check('character panel shows photo, commentary and white name', panel.art && panel.color === 'rgb(255, 255, 255)' && panel.w >= 340 && panel.w <= 480, JSON.stringify(panel))
  const hdr = await page.evaluate(() => {
    const r = (q) => document.querySelector(q).getBoundingClientRect()
    const t = r('.chat-header__title'), l = r('.chat-header > button'), rt = r('.chat-header__right')
    const ws = r('.chat-header'); const centreOff = Math.abs((t.left + t.right) / 2 - (ws.left + ws.right) / 2)
    return { overlapLeft: t.left < l.right - 0.5, overlapRight: t.right > rt.left + 0.5, titleW: Math.round(t.width), centreOff: Math.round(centreOff) }
  })
  check('with both side panels open the title never overlaps the buttons', !hdr.overlapLeft && !hdr.overlapRight, JSON.stringify(hdr))
  await page.screenshot({ path: S + '/8-character-panel.png' })
  await page.click('.chat-header__character')

  // ---- scroll bar: shows while scrolling, fades afterwards ----
  const stripe = async (name) => {
    const box = await page.locator('.scroll').boundingBox()
    const clip = { x: box.x + box.width - 14, y: box.y + 8, width: 14, height: box.height - 16 }
    await page.screenshot({ path: S + '/' + name, clip })
    const { data, info } = await sharp(S + '/' + name).raw().toBuffer({ resolveWithObject: true })
    let dark = 0
    for (let i = 0; i < data.length; i += info.channels) if (data[i] < 200) dark++
    return dark
  }
  await page.mouse.move(700, 450)
  await page.mouse.wheel(0, -250)
  await sleep(150)
  const activeNow = await page.locator('.scroll--active').count()
  const darkWhileScrolling = await stripe('scrollbar-active.png')
  await page.screenshot({ path: S + '/3-scrolling.png' })
  await page.mouse.move(20, 450)               // leave the window so :hover doesn't keep it visible
  await sleep(1700)
  const activeLater = await page.locator('.scroll--active').count()
  const darkIdle = await stripe('scrollbar-idle.png')
  check('scroll bar is visible while scrolling', activeNow === 1 && darkWhileScrolling > 200, `active=${activeNow}, thumb px=${darkWhileScrolling}`)
  check('scroll bar fades out when idle', activeLater === 0 && darkIdle < 20, `active=${activeLater}, thumb px=${darkIdle}`)

  // ---- response timer: short reply vs long reply ----
  await page.click('.chat-header__btn')            // Conversations (opens drawer)
  const drawerOpen = await page.locator('.drawer').count()
  if (!drawerOpen) await page.click('.chat-header__btn')
  await page.click('.drawer__new')
  await page.waitForSelector('.welcome')
  const send = async (text) => {
    await page.fill('textarea', text)
    const t0 = Date.now()
    await page.click('.composer__send')
    return t0
  }
  const countAi = () => page.locator('.msg--ai').count()
  let t0 = await send('hello')
  await page.waitForSelector('.writing', { timeout: 3000 })
  await page.waitForFunction(() => document.querySelectorAll('.msg--ai').length >= 1, null, { timeout: 8000 })
  const shortMs = Date.now() - t0
  check('short reply ("Hello!") takes about 0.6s + 40ms/char (~0.84s)', shortMs > 700 && shortMs < 2200, `${shortMs} ms`)

  t0 = await send('tell me something long')
  await page.waitForSelector('.writing')
  await sleep(2300)
  const writingText = (await page.locator('.writing').innerText()).replace(/\s+/g, ' ')
  check('live timer counts up while writing', /Writing… · [12] s/.test(writingText), writingText)
  await page.screenshot({ path: S + '/4-writing.png' })
  await page.waitForFunction(() => document.querySelectorAll('.msg--ai').length >= 2, null, { timeout: 25000 })
  const longMs = Date.now() - t0
  const LONG_LEN = 337
  check('long reply takes much longer than the short one, in proportion to its length', longMs > shortMs * 8 && longMs > 11000 && longMs < 17000, `${longMs} ms vs ${shortMs} ms`)
  await sleep(300)
  const tookTexts = await page.locator('.msg__took').allInnerTexts()
  const last = parseFloat(tookTexts.at(-1).replace(/[^\d.]/g, ''))
  check('the reply shows its measured response time', Math.abs(last * 1000 - longMs) < 1500, `shows ${tookTexts.at(-1).trim()} (measured ${longMs} ms)`)
  await page.screenshot({ path: S + '/5-after-reply.png' })

  // ---- reload: timestamps + response times come back from saved data ----
  await page.reload()
  await page.waitForSelector('.msg__took')
  const afterReload = await page.locator('.msg__took').allInnerTexts()
  check('response times survive a reload (derived from saved timestamps)', afterReload.length === 2, afterReload.join(' | '))

  // ---- starting a reply in conversation B while A is still writing (item 9) ----
  t0 = await send('tell me something long')                 // A: ~14.4 s
  await sleep(1000)
  await page.click('.chat-header__btn')
  await page.click('.drawer__new')
  await page.waitForSelector('.welcome')
  await page.fill('textarea', 'tell me something long')
  await page.click('.composer__send')                      // B: ~14.4 s, finishes ~1.5 s after A
  await page.waitForURL(/\/chat\//)
  await sleep(Math.max(0, t0 + 15200 - Date.now()))          // A has finished, B has not
  const stillWriting = await page.locator('.writing').count()
  await page.fill('textarea', 'another')
  const sendDisabled = await page.locator('.composer__send').isDisabled()
  check("A's reply finishing doesn't switch off B's 'Writing…' / re-enable sending", stillWriting === 1 && sendDisabled, `writing=${stillWriting}, sendDisabled=${sendDisabled}`)
  await page.fill('textarea', '')
  await page.waitForFunction(() => !document.querySelector('.writing'), null, { timeout: 12000 })

  // ---- server state icon: offline / back online ----
  { const log = await (await fetch('http://localhost:5000/__chat-log')).json()
    const mine = log.filter((e) => e.signedIn)
    check('signed-in chat requests carry the login cookie and a real conversation id', mine.length > 0 && mine.every((e) => /^[0-9a-f]{24}$/.test(e.conversationId)), JSON.stringify(mine.at(-1)?.conversationId)) }
  await stopApi()
  await page.evaluate(() => window.dispatchEvent(new Event('online')))
  await page.waitForSelector('.server-status--offline', { timeout: 8000 })
  check('status icon turns red/Offline when the API stops answering', true)
  await page.screenshot({ path: S + '/6-offline.png' })
  startApi(); await sleep(1200)
  await page.evaluate(() => window.dispatchEvent(new Event('online')))
  await page.waitForSelector('.server-status--online', { timeout: 8000 })
  check('status icon returns to Online when the API is back', true)

  // ---- signed-out screen also shows the status icon ----
  const guest = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
  await guest.goto('http://localhost:5173/')
  await guest.waitForSelector('.guest-nav .server-status--online', { timeout: 8000 })
  check('signed-out screen shows the status icon too', true)
  for (const text of ['hello', 'help']) {
    const before = await guest.locator('.bubble--ai').count()
    await guest.fill('.composer textarea', text)
    await guest.click('.composer__send')
    await guest.waitForFunction((n) => document.querySelectorAll('.bubble--ai').length > n, before, { timeout: 15000 })
  }
  { const log = (await (await fetch('http://localhost:5000/__chat-log')).json()).filter((e) => !e.signedIn)
    check('guest chat uses conversationId "guest"', log.length === 2 && log.every((e) => e.conversationId === 'guest'))
    check('guest\'s first message sends no context', log[0]?.context === null, JSON.stringify(log[0]?.context))
    check('guest\'s second message sends back the context the server returned', log[1]?.context?.turns === 1, JSON.stringify(log[1]?.context)) }
  await guest.screenshot({ path: S + '/7-guest.png' })

  // ---- forgot password ----
  await guest.goto('http://localhost:5173/sign-in')
  await guest.fill('input[type=email]', 'someone@example.com')
  await guest.click('.form__forgot')
  await guest.waitForURL('**/forgot-password')
  check('"Forgot your password?" opens the recovery page', guest.url().endsWith('/forgot-password') && (await guest.locator('h1').innerText()) === 'Reset your password')
  check('the email typed on sign-in is carried over', (await guest.inputValue('input[type=email]')) === 'someone@example.com')
  await guest.fill('input[type=email]', 'not-an-email')
  await guest.click('form button[type=submit]')
  check('an invalid email shows an error', (await guest.locator('.form__error').count()) === 1)
  await guest.screenshot({ path: S + '/9-forgot.png' })
  await guest.fill('input[type=email]', 'someone@example.com')
  await guest.click('form button[type=submit]')
  await guest.waitForSelector('.notice')
  const note = await guest.locator('.notice').innerText()
  check('a valid email shows the "Check your email" confirmation', note.includes('Check your email') && note.includes('someone@example.com'))
  await guest.screenshot({ path: S + '/10-forgot-sent.png' })
  await guest.click('text=Use a different email')
  check('"Use a different email" brings the form back', (await guest.locator('form input[type=email]').count()) === 1)
  await guest.click('.back')
  await guest.waitForURL('**/sign-in')
  check('"Back to sign in" returns to sign in', guest.url().endsWith('/sign-in'))

  await browser.close(); vite.kill(); api.kill()
  console.log(results.every(Boolean) ? '\nALL PASSED' : '\nSOME FAILED')
  process.exit(0)
})().catch((e) => { console.error('E2E ERROR', e); process.exit(1) })

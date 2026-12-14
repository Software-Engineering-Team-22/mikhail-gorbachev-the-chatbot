const { chromium } = require('playwright')
const { spawn } = require('child_process')
const sharp = require('sharp')
const S = process.argv[2] || __dirname
const APP = require('path').resolve(__dirname, '..')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let api
const results = []
const check = (name, ok, extra = '') => { results.push(ok); console.log((ok ? 'PASS' : 'FAIL') + '  ' + name + (extra ? '  -> ' + extra : '')) }
const typeAndSend = async (page, text) => { await page.fill('.composer textarea', text); await page.press('.composer textarea', 'Enter') }
const freeze = (page, ms) => page.evaluate((t) => {
  document.querySelectorAll('.cam, .cam *').forEach((el) => el.getAnimations().forEach((a) => {
    if (a.effect.getTiming().iterations === Infinity) { a.pause(); a.currentTime = 0 } else { a.pause(); a.currentTime = t }
  }))
}, ms)

;(async () => {
  api = spawn('node', [S + '/mock-api.cjs'], { stdio: 'ignore' })
  const vite = spawn('node', ['node_modules/vite/bin/vite.js', '--port', '5173', '--strictPort'], { cwd: APP, stdio: 'ignore' })
  for (let i = 0; i < 60; i++) { try { await fetch('http://localhost:5173'); break } catch { await sleep(500) } }
  const browser = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] })

  // ================= signed in =================
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await ctx.newPage()
  page.on('pageerror', (e) => console.log('PAGE ERROR', e.message))
  const posts = []
  page.on('request', (r) => { if (r.method() !== 'GET' && r.url().includes('/api/') && !r.url().includes('/auth')) posts.push(r.method() + ' ' + new URL(r.url()).pathname) })
  await page.goto('http://localhost:5173/sign-in')
  await page.fill('input[type=email]', 'test@example.com')
  await page.fill('input[type=password]', 'pass1234')
  await page.click('form button[type=submit]')
  await page.waitForURL('http://localhost:5173/')
  await page.waitForSelector('.server-status--online')

  // a normal message still works
  await typeAndSend(page, 'hello')
  await page.waitForURL(/\/chat\//)
  await page.waitForFunction(() => document.querySelectorAll('.bubble--ai').length >= 1, null, { timeout: 15000 })
  const base = { msgs: await page.locator('.msg').count(), posts: posts.length }
  check('a normal message still sends and gets a reply', base.msgs === 2 && posts.some((p) => p.includes('/api/chat')), JSON.stringify(base))

  // ---- type 1984 ----
  await typeAndSend(page, '1984')
  await page.waitForSelector('.cam', { timeout: 2000 })
  const t0 = Date.now()
  const style = await page.evaluate(() => { const s = getComputedStyle(document.querySelector('.cam')); return { pos: s.position, pe: s.pointerEvents, z: s.zIndex } })
  check('camera appears, fixed above the interface and ignoring clicks', style.pos === 'fixed' && style.pe === 'none' && Number(style.z) >= 1000, JSON.stringify(style))
  check('the input box is cleared', (await page.inputValue('.composer textarea')) === '')
  // while it plays the box still works and nothing was sent
  await page.fill('.composer textarea', 'still typing')
  check('the message box stays usable while the camera plays', (await page.inputValue('.composer textarea')) === 'still typing')
  await page.fill('.composer textarea', '')
  await page.waitForSelector('.cam', { state: 'detached', timeout: 9000 })
  const took = (Date.now() - t0) / 1000
  check('camera goes away by itself after about 5 s', took > 4.5 && took < 7, took.toFixed(1) + ' s')
  check('"1984" was not sent, saved or shown', (await page.locator('.msg').count()) === base.msgs && posts.length === base.posts && !(await page.content()).includes('>1984<'), JSON.stringify({ msgs: await page.locator('.msg').count(), posts: posts.length }))

  // ---- again, and look at the frames ----
  await typeAndSend(page, '  1984  ')
  await page.waitForSelector('.cam', { timeout: 2000 })
  check('it can be triggered again (spaces around 1984 are ignored)', true)
  await typeAndSend(page, '1984')   // typed while playing: swallowed, no second camera, nothing sent
  check('typing 1984 while it plays adds no second camera', (await page.locator('.cam').count()) === 1)
  const frames = []
  for (const t of [350, 800, 1500, 2400, 3300, 4100, 4750, 5150]) {
    await freeze(page, t)
    await sleep(60)
    frames.push(await page.screenshot({ clip: { x: 1440 - 380, y: 900 - 300, width: 380, height: 300 } }))
  }
  await freeze(page, 2400)
  const r = await page.evaluate(() => { const b = document.querySelector('.cam').getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, vw: innerWidth, vh: innerHeight } })
  check('mid-scan the camera is inside the screen at 1440x900', r.l >= 0 && r.t >= 0 && r.r <= r.vw + 13 && r.b <= r.vh + 15, JSON.stringify(r))
  await page.evaluate(() => document.querySelectorAll('.cam, .cam *').forEach((el) => el.getAnimations().forEach((a) => a.play())))
  await page.waitForSelector('.cam', { state: 'detached', timeout: 9000 })
  check('still nothing sent or saved after three tries', posts.length === base.posts && (await page.locator('.msg').count()) === base.msgs)
  const sheet = await sharp({ create: { width: 380 * 4, height: 300 * 2, channels: 3, background: '#fff' } })
    .composite(frames.map((f, i) => ({ input: f, left: (i % 4) * 380, top: Math.floor(i / 4) * 300 }))).png().toBuffer()
  await sharp(sheet).resize(1520 / 1.6).toFile(S + '/11-camera-frames.png')

  // a "1984" with other text is an ordinary message
  await typeAndSend(page, '1984 was a book')
  await page.waitForFunction((n) => document.querySelectorAll('.msg').length > n, base.msgs, { timeout: 15000 })
  check('"1984 was a book" is an ordinary message (only the exact input is special)', (await page.locator('.cam').count()) === 0 && posts.filter((p) => p.includes('/api/chat')).length === 2)

  await page.waitForSelector('.writing', { state: 'detached', timeout: 25000 })
  // ================= other screen sizes =================
  for (const [w, h] of [[1024, 640], [800, 600], [390, 844]]) {
    await page.setViewportSize({ width: w, height: h })
    await typeAndSend(page, '1984')
    await page.waitForSelector('.cam')
    await freeze(page, 2400)
    const b = await page.evaluate(() => { const e = document.querySelector('.cam').getBoundingClientRect(); return { l: e.left, t: e.top, r: e.right, b: e.bottom, vw: innerWidth, vh: innerHeight, sw: document.documentElement.scrollWidth } })
    check(`fits at ${w}x${h} without a horizontal scrollbar`, b.l >= 0 && b.t >= 0 && b.r <= w + 13 && b.b <= h + 15 && b.sw <= w, JSON.stringify(b))
    await page.screenshot({ path: S + `/12-camera-${w}.png` })
    await page.evaluate(() => document.querySelectorAll('.cam, .cam *').forEach((el) => el.getAnimations().forEach((a) => a.play())))
    await page.waitForSelector('.cam', { state: 'detached', timeout: 9000 })
  }
  await ctx.close()

  // ================= signed out =================
  const gctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const guest = await gctx.newPage()
  const gposts = []
  guest.on('request', (r) => { if (r.method() === 'POST' && r.url().includes('/api/chat')) gposts.push(r.url()) })
  await guest.goto('http://localhost:5173/')
  await guest.waitForSelector('.guest-nav')
  await typeAndSend(guest, '1984')
  await guest.waitForSelector('.cam', { timeout: 2000 })
  await freeze(guest, 2400)
  await guest.screenshot({ path: S + '/13-camera-guest.png' })
  await guest.evaluate(() => document.querySelectorAll('.cam, .cam *').forEach((el) => el.getAnimations().forEach((a) => a.play())))
  await guest.waitForSelector('.cam', { state: 'detached', timeout: 9000 })
  check('signed-out guests get it too, with no request to the API', gposts.length === 0 && (await guest.locator('.msg').count()) === 0)
  await typeAndSend(guest, '1984')
  await guest.waitForSelector('.cam', { timeout: 2000 })
  check('guests can trigger it again', true)

  // reduced motion: fades instead of sliding
  await gctx.close()
  const rctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  const rp = await rctx.newPage()
  await rp.goto('http://localhost:5173/'); await rp.waitForSelector('.guest-nav')
  await typeAndSend(rp, '1984'); await rp.waitForSelector('.cam')
  const an = await rp.evaluate(() => getComputedStyle(document.querySelector('.cam')).animationName)
  check('with "reduce motion" on it only fades', an === 'cam-fade', an)
  await rp.waitForSelector('.cam', { state: 'detached', timeout: 7000 })

  await browser.close(); vite.kill(); api.kill()
  console.log(results.every(Boolean) ? 'ALL PASSED' : 'SOME FAILED')
  process.exit(0)
})().catch((e) => { console.error(e); process.exit(1) })

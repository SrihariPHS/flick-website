// Uses the built site the way a visitor would: npm run build, npx vite preview --port 4319, npm run check
import { chromium } from 'playwright-core'
const url = process.argv[2] ?? 'http://localhost:4319/'
let bad = 0
const is = (name, ok, got = '') => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', name, ok ? '' : JSON.stringify(got)) }
// One browser for each page: some Macs close a test browser after half a minute.
const open = async (options, script) => {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu'] }), page = await browser.newPage(options); page.done = () => browser.close()
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text()) && is('console ' + m.text(), false))
  page.on('pageerror', (e) => is('page error ' + e.message, false))
  page.on('requestfailed', (r) => is('request ' + r.url(), false))
  if (script) await page.addInitScript(script)
  await page.goto(url); await page.waitForTimeout(1900)
  return page
}
const see = async (p, s) => { await p.evaluate((s) => document.querySelector(s).scrollIntoView({ behavior: 'instant', block: 'center' }), s); await p.waitForTimeout(1100) }
const go = async (p, s, screens = 0) => { await p.evaluate(([s, n]) => scrollTo({ top: document.querySelector(s).getBoundingClientRect().top + scrollY + n * innerHeight, behavior: 'instant' }), [s, screens]); await p.waitForTimeout(1600) }
const topOf = (p, s) => p.evaluate((s) => document.querySelector(s).getBoundingClientRect().top, s)
const words = (p, s) => p.locator(s).innerText()
/** Wide and narrow screens: nothing spills, nothing is cut, and everything you press is big enough. */
async function sizes(width, height, touch, more) {
  const p = await open({ viewport: { width, height }, hasTouch: touch, isMobile: touch })
  const r = await p.evaluate((w) => ({ over: Math.max(document.documentElement.scrollWidth, innerWidth) - w,
    small: [...document.querySelectorAll('button:not([tabindex="-1"]), a')].filter((e) => { const b = e.getBoundingClientRect(); return b.width && !e.closest('.foot-say p, .credits, .needs, .desk, .mac .switch, .nav button') && !e.matches('.skip') && getComputedStyle(e).opacity !== '0' && Math.max(b.height, b.width) < 43.5 }).map((e) => (e.ariaLabel || e.innerText) + ' ' + Math.round(e.getBoundingClientRect().height)),
    cut: [...document.querySelectorAll('h1,h2,h3,p,.get,.event')].filter((e) => { const b = e.getBoundingClientRect(); return b.width > 2 && !e.closest('.desk, .job') && (b.right > w + 1 || b.left < -1) }).map((e) => e.innerText.slice(0, 30)) }), width)
  is(`${width} no sideways scroll`, r.over <= 0, r.over); is(`${width} nothing cut off`, !r.cut.length, r.cut); is(`${width} targets are big enough`, !r.small.length, r.small)
  if (touch) { is(`${width} the slim menu still has a finger-sized button`, await p.evaluate(() => { const e = document.querySelector('.nav button'), b = e.getBoundingClientRect(), x = b.left + b.width / 2; return [b.top - 6, b.bottom + 6].every((y) => e.contains(document.elementFromPoint(x, y))) })); await p.tap('.nav button'); await p.waitForTimeout(600); await p.locator('.nav a[href="#learn"]').last().tap(); await p.waitForTimeout(5000); const y = await topOf(p, '#learn'); is(`${width} the menu takes you there`, Math.abs(y) < 40, y) }
  await more?.(p); await p.done()
}
async function keyboardOnly() {
  const p = await open({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  const seen = []; let ringless = 0
  for (let i = 0; i < 110; i++) {
    await p.keyboard.press('Tab')
    const f = await p.evaluate(() => { const e = document.activeElement; if (e === document.body) return null; const c = getComputedStyle(e); return { n: (e.getAttribute('aria-label') || e.innerText || e.tagName).slice(0, 26), ring: c.outlineStyle !== 'none' || c.boxShadow !== 'none' || e.matches('input,textarea') } })
    if (!f) break
    seen.push(f.n); if (!f.ring) { ringless++; console.log('no ring', f.n) }
  }
  is('Tab reaches everything and leaves', seen.length > 25 && seen.length < 110, seen.length); is('every stop shows where you are', !ringless); await p.done()
}
/** Pressing things never moves the rest of the page. */
async function steady(width, height, half) {
  const p = await open({ viewport: { width, height } }); await p.waitForTimeout(1500)
  const tall = () => p.evaluate(() => document.documentElement.scrollHeight), was = await tall(), moved = []
  for (const s of ['.q-trigger', '.get-card .seg-one', '.prefs aside button', '.sizes button', '.learn-art > .again', '.say-yes', '.asked > .again', '.idea'].filter((_, i) => i % 2 === half)) for (let i = 0; i < Math.min(5, await p.locator(s).count()); i++) { const b = p.locator(s).nth(i); if (!(await b.isVisible()) || (await b.isDisabled())) continue; await b.evaluate((e) => e.click()); await p.waitForTimeout(200); const mid = await tall(); await p.waitForTimeout(650); const end = await tall(); if (mid !== was || end !== was) moved.push([s, i, mid - was, end - was]) }
  is(`${width} pressing things never shifts the page`, !moved.length, moved); await p.done()
}
const no3d = () => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return t === 'webgl2' ? null : g.call(this, t, ...a) } }
async function plain() { const p = await open({ viewport: { width: 1280, height: 800 } }, no3d); is('without 3D graphics the photographs are still there', (await p.locator('.view[data-live]').count()) === 0 && await p.evaluate(() => { const i = document.querySelector('.hero img'); return i.complete && i.naturalWidth > 1000 && getComputedStyle(document.querySelector('.hero .view-near')).visibility === 'visible' })); await p.done() }

/** On an everyday laptop each of these can be seen whole. */
async function fits(width, height) {
  const p = await open({ viewport: { width, height } })
  const over = await p.evaluate(() => ['#top', '.talk-pin', '#try > div', '#learn > div', '.many-pin', '#safe > div', '#proof > div', '#get > div', '.foot'].map((s) => [s, Math.round(document.querySelector(s).offsetHeight - innerHeight)]).filter(([, n]) => n > 0)); is(`${width} by ${height}: each section fits on one screen`, !over.length, over)
  const moved = []; for (const s of ['#try', '#learn', '#safe', '#proof', '#get']) for (const n of [0.05, 0.5]) { await p.evaluate(([s, n]) => scrollTo({ top: document.querySelector(s).getBoundingClientRect().top + scrollY + n * innerHeight, behavior: 'instant' }), [s, n]); await p.waitForTimeout(120); const y = await topOf(p, s + ' > div'); if (Math.abs(y) > 1) moved.push([s, n, y]) }
  is('and stays whole for half a screen of scrolling', !moved.length, moved)
  await p.done()
}
/** Stop scrolling a little early, going down or coming back up, and the page finishes the move. Stop far from anything and it leaves you there. */
async function settles() {
  const p = await open({ viewport: { width: 1440, height: 780 } }), got = []; await p.mouse.move(200, 400)
  for (const [s, from, way, whole] of [['#try', -0.8, 1, true], ['#safe', -0.7, 1, true], ['#learn', 1.25, -1, true], ['.asks', 0.05, 1, false]]) {
    await p.evaluate(([s, n]) => scrollTo({ top: document.querySelector(s).getBoundingClientRect().top + scrollY + n * innerHeight, behavior: 'instant' }), [s, from]); await p.waitForTimeout(400)
    for (let i = 0; i < 4; i++) { await p.mouse.wheel(0, way * 110); await p.waitForTimeout(40) }
    await p.waitForTimeout(1000); const mid = await p.evaluate(() => scrollY); await p.waitForTimeout(1700); const end = await p.evaluate(() => scrollY)
    if (whole ? Math.abs(await topOf(p, s + ' > div')) > 1 : Math.abs(end - mid) > 8) got.push([s, from, mid, end])
  }
  is('stopping near a section settles on it, and nowhere else', !got.length, got)
  const name = () => p.evaluate(() => { const pic = document.querySelector('.foot-top').getBoundingClientRect(), all = [...document.querySelectorAll('.foot-letter')].map((e) => e.getBoundingClientRect()); return { up: all.filter((r) => r.top < pic.bottom - 4).length, whole: all.every((r) => r.top > 0 && r.bottom < pic.bottom) } })
  await go(p, '.foot', -0.5); const early = await name(); await p.mouse.wheel(0, 110); await p.waitForTimeout(4200); const late = await name()
  is('the name waits for the bottom of the page, then comes up whole', early.up === 0 && late.up === 5 && late.whole, [early, late]); await p.done()
}
async function top() {
  const p = await open({ viewport: { width: 1440, height: 900 } })
  is('the opening picture is alive', (await p.locator('.hero[data-live]').count()) === 1)
  await p.waitForTimeout(4300); is('opening: the request gets done', /Calendar|Adding|Dinner is on Friday/.test(await words(p, '.work')), await words(p, '.work'))
  const left = (d) => p.evaluate((d) => { const e = document.querySelector('.dinner').getBoundingClientRect(), x = [...document.querySelectorAll('.day')][d].getBoundingClientRect(); return e.left >= x.left - 2 && e.right <= x.right + 4 }, d)
  const land = (d) => p.waitForFunction((d) => { const e = document.querySelector('.dinner'), x = [...document.querySelectorAll('.day')][d]; return getComputedStyle(e).opacity > 0.95 && Math.abs(x.getBoundingClientRect().left + 4 - e.getBoundingClientRect().left) < 8 }, d, { timeout: 9000 }).catch(() => {})
  const seen = () => p.evaluate(() => +getComputedStyle(document.querySelector('.dinner')).opacity)
  await go(p, '.talk', 0.05); const a = await seen(); await go(p, '.talk', 1.1); await land(2); const b = [await seen(), await left(2)]; await go(p, '.talk', 2); await land(1); const c = await left(1)
  is('dinner goes on Saturday, then moves to Friday', a < 0.1 && b[0] > 0.9 && b[1] && c, [a, b, c])
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(900); await p.click('.acts a[href="#try"]'); await p.waitForTimeout(300); const y = await p.evaluate(() => scrollY); await p.waitForTimeout(4000)
  is('Try it here glides there gently', y < 300 && Math.abs(await topOf(p, '#try')) < 5, [y, await topOf(p, '#try')])
  await p.click('.nav a[href="#learn"]'); await p.waitForTimeout(4000); is('the menu takes you there', Math.abs(await topOf(p, '#learn')) < 5); await p.done()
}
async function desk() {
  const p = await open({ viewport: { width: 1440, height: 900 } }); await see(p, '.screen')
  is('it starts with one window', (await p.locator('.desk .app').count()) === 1)
  await p.click('.idea:nth-child(2)'); await p.waitForFunction(() => /Taxi/.test(document.querySelector('.desk').innerText), null, { timeout: 25000 }).catch(() => {}); is('Flick fills in the receipts', /Taxi/.test(await words(p, '.desk')))
  await p.click('.idea:nth-child(3)'); await p.waitForFunction(() => /Needs approval/i.test(document.querySelector('.desk').innerText), null, { timeout: 25000 }).catch(() => {}); is('and asks before it sends', /Needs approval/i.test(await words(p, '.desk')), (await words(p, '.desk')).slice(0, 200))
  is('the windows it opened stand side by side', await p.evaluate(() => { const b = [...document.querySelectorAll('.desk .app')].map((e) => e.getBoundingClientRect()).sort((a, b) => a.left - b.left); return b.length === 3 && b[0].right <= b[1].left && b[1].right <= b[2].left }))
  await p.done()
}
async function pressing() {
  const p = await open({ viewport: { width: 1440, height: 900 } })
  await go(p, '#learn'); is('the question is asked first', /words big/.test(await words(p, '.learn-bar')), await words(p, '.learn-bar')); await p.waitForSelector('.note[data-now]', { timeout: 9000 }); const big = () => p.evaluate(() => document.querySelector('.prefs').getBoundingClientRect().height), was = await big(); is('note one is on Displays', (await p.locator('.prefs aside button:has-text("Displays") .note[data-now]').count()) === 1); is('and nothing covers it', await p.evaluate(() => { const n = document.querySelector('.note[data-now]'), b = n.getBoundingClientRect(); return [0.1, 0.5, 0.95].every((k) => n.contains(document.elementFromPoint(b.left + b.width * k, b.top + b.height / 2))) })); await p.click('.prefs aside button:has-text("Displays")'); await p.waitForTimeout(700); is('note two is on Larger Text', (await p.locator('.sizes button:first-child .note[data-now]').count()) === 1); await p.click('.sizes button:first-child'); await p.waitForTimeout(1300); is('everything on that screen gets bigger', (await big()) > was * 1.2, [was, await big()])
  is('and the notes finish', /Bigger words/.test(await words(p, '.learn-bar'))); await p.click('.learn-art > .again'); await p.waitForSelector('.note[data-now]', { timeout: 9000 }); await p.waitForTimeout(300); is('and can start again', /Press 1/.test(await words(p, '.learn-bar')))
  await p.done()
}
async function many(width, height) {
  const p = await open({ viewport: { width, height } }), jobs = () => p.evaluate(() => [...document.querySelectorAll('.job')].filter((e) => +getComputedStyle(e).opacity > 0.5).length), ticks = () => p.locator('.job .bar-check').count()
  await go(p, '#five', 0.02); const a = [await jobs(), await ticks()]; await go(p, '#five', 1.9); await p.waitForTimeout(900); const b = [await jobs(), await ticks()]; await go(p, '#five', 3.19); await p.waitForTimeout(1200); const c = [await jobs(), await ticks()]
  is(`${width} one Flick becomes five, and all five finish`, a[0] === 1 && !a[1] && b[0] === 5 && b[1] < 5 && c[0] === 5 && c[1] === 5, [a, b, c])
  if (width > 1000) is('and all five can be seen', await p.evaluate(() => [...document.querySelectorAll('.job-card')].every((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight })))
  await see(p, '.dial'); await p.waitForTimeout(3200); is(`${width} the numbers count up to the results`, /32/.test(await words(p, '.dial >> nth=0')) && /13/.test(await words(p, '.dial >> nth=1'))); await p.done()
}
async function answering() {
  const p = await open({ viewport: { width: 1440, height: 900 } })
  await see(p, '.letter'); await p.waitForSelector('.asked-bar:not([inert])'); await p.waitForTimeout(900); is('nothing is sent at first', !(await p.locator('.ours[data-sent]').count())); await p.click('.say-no'); await p.waitForTimeout(700); is('No leaves it alone', /Left it for you/.test(await words(p, '.asked-bar')) && !(await p.locator('.ours[data-sent]').count())); await p.click('.asked > .again'); await p.waitForTimeout(900); await p.click('.say-yes'); await p.waitForTimeout(900); is('Yes sends it', (await p.locator('.ours[data-sent]').count()) === 1)
  await p.done()
}
async function getting() {
  const p = await open({ viewport: { width: 1440, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] })
  await see(p, '.ways-boxes'); await p.click('.get-card .seg-one:has-text("Mac")'); await p.waitForTimeout(500); await p.click('.copy'); is('the line copies exactly', (await p.evaluate(() => navigator.clipboard.readText())) === 'curl -fsSL https://flick.inkwork.studio/mac.txt | bash')
  is('the Mac line can be read first', /\/Flick\/blob\/[\w.-]+\/install\.sh$/.test(await p.locator('.way-box:not([inert]) .needs a').getAttribute('href')))
  await p.click('.get-card .seg-one:has-text("Windows")'); await p.waitForTimeout(600); const pc = p.locator('.way-box:not([inert])'); await pc.locator('.copy').click(); await p.waitForTimeout(300)
  is('the Windows line copies exactly', (await p.evaluate(() => navigator.clipboard.readText())) === 'irm https://flick.inkwork.studio/windows.txt | iex'); is('and it is the one shown', (await pc.locator('code').innerText()) === 'irm https://flick.inkwork.studio/windows.txt | iex')
  is('the Windows line can be read first', /\/Flick\/blob\/[\w.-]+\/Windows\/Install\.ps1$/.test(await pc.locator('.needs a').getAttribute('href')))
  const page = await p.content(); is('nothing on the page downloads a file', !(await p.locator('a').evaluateAll((all) => all.map((a) => a.href).filter((h) => /\.(exe|zip|dmg|pkg|msi)\b|releases\/download/i.test(h)))).length); is('and nothing tells you to get past a warning', !/run anyway|protected your PC|more info/i.test(page))
  await see(p, '.questions'); await p.click('text=Can it get things wrong?'); await p.waitForTimeout(700); is('a question opens', await p.locator('text=Start with jobs you can undo').isVisible())
  await see(p, '.foot-word'); is('the foot links to the rest', (await p.locator('.foot nav a').count()) === 8); await p.done()
}
const touch = async (p) => { await see(p, '.letter'); await p.waitForSelector('.asked-bar:not([inert])'); await p.waitForTimeout(900); await p.tap('.say-yes'); await p.waitForTimeout(500); is('Yes works by touch', (await p.locator('.ours[data-sent]').count()) === 1) }
// Four at a time: every page draws several photographs.
const jobs = [() => many(1440, 820), () => many(390, 844), pressing, answering, getting, top, desk, keyboardOnly, () => steady(1440, 900, 0), () => steady(1440, 900, 1), () => steady(390, 844, 0), () => steady(390, 844, 1), () => sizes(390, 844, true, touch), () => sizes(320, 640, true), () => sizes(1024, 768), () => sizes(768, 1024), plain, settles, () => fits(1280, 660), () => fits(1440, 780), () => fits(1920, 1080)]
await Promise.all([0, 1, 2, 3].map(async () => { for (let job; (job = jobs.shift()); ) await job() }))
console.log(bad ? bad + ' failed' : 'all good'); process.exit(bad ? 1 : 0)

// Uses the built site the way a visitor would: npm run build, npx vite preview --port 4319, npm run check
import { chromium } from 'playwright-core'
const url = process.argv[2] ?? 'http://127.0.0.1:4319/'
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu'] })
let bad = 0
const is = (name, ok, got = '') => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', name, ok ? '' : JSON.stringify(got)) }
const open = async (options, script) => {
  const page = await (await browser.newContext(options)).newPage()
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
    small: [...document.querySelectorAll('button:not([tabindex="-1"]), a')].filter((e) => { const b = e.getBoundingClientRect(); return b.width && !e.closest('.foot-say p, .credits, .needs, .desk') && !e.matches('.skip') && getComputedStyle(e).opacity !== '0' && Math.max(b.height, b.width) < 43.5 }).map((e) => (e.ariaLabel || e.innerText) + ' ' + Math.round(e.getBoundingClientRect().height)),
    cut: [...document.querySelectorAll('h1,h2,h3,p,.get,.event')].filter((e) => { const b = e.getBoundingClientRect(); return b.width > 2 && !e.closest('.desk') && (b.right > w + 1 || b.left < -1) }).map((e) => e.innerText.slice(0, 30)) }), width)
  is(`${width} no sideways scroll`, r.over <= 0, r.over); is(`${width} nothing cut off`, !r.cut.length, r.cut); is(`${width} targets are big enough`, !r.small.length, r.small)
  if (touch) { await p.tap('.nav button'); await p.waitForTimeout(600); await p.locator('.nav a[href="#safe"]').last().tap(); await p.waitForTimeout(5000); const y = await topOf(p, '#safe'); is(`${width} the menu takes you there`, Math.abs(y) < 40, y) }
  await more?.(p); await p.context().close()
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
  is('Tab reaches everything and leaves', seen.length > 25 && seen.length < 110, seen.length); is('every stop shows where you are', !ringless)
}
/** Pressing things never moves the rest of the page. */
async function steady(width, height) {
  const p = await open({ viewport: { width, height } }); await p.waitForTimeout(1500)
  const tall = () => p.evaluate(() => document.documentElement.scrollHeight), was = await tall(), moved = []
  for (const s of ['.q-trigger', '.way', '.one-pill', '.prefs-side button', '.sizes button', '.done', '.guide .again', '.yes', '.yesno .again', '.idea']) for (let i = 0; i < Math.min(5, await p.locator(s).count()); i++) { const b = p.locator(s).nth(i); if (!(await b.isVisible()) || (await b.isDisabled())) continue; await b.evaluate((e) => e.click()); await p.waitForTimeout(200); const mid = await tall(); await p.waitForTimeout(650); const end = await tall(); if (mid !== was || end !== was) moved.push([s, i, mid - was, end - was]) }
  is(`${width} pressing things never shifts the page`, !moved.length, moved)
}
const no3d = () => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return t === 'webgl2' ? null : g.call(this, t, ...a) } }
async function plain() { const p = await open({ viewport: { width: 1280, height: 800 } }, no3d); is('without 3D graphics there is still a page', (await p.locator('.scene[data-plain]').count()) === 1 && (await p.locator('h1').boundingBox()).height > 60); is('and still a pointer', await p.locator('.hand svg').isVisible()) }

const tip = (p, s) => p.evaluate((s) => { const m = new DOMMatrix(getComputedStyle(document.querySelector('.hand')).transform), b = document.querySelector(s).getBoundingClientRect(); return m.e > b.left - 4 && m.e < b.right + 4 && m.f > b.top - 4 && m.f < b.bottom + 4 }, s)
async function top() {
  const p = await open({ viewport: { width: 1440, height: 900 } })
  is('the rays are drawn', (await p.locator('.scene[data-plain]').count()) === 0)
  await p.waitForTimeout(4300); is('opening: the request gets done', /Working|Dinner is on Friday|Added|Fill in/.test(await words(p, '.little')), await words(p, '.little'))
  const land = (d) => p.waitForFunction((d) => { const e = document.querySelector('.dinner'), x = [...document.querySelectorAll('.day')][d]; return getComputedStyle(e).opacity > 0.95 && Math.abs(x.getBoundingClientRect().left - e.getBoundingClientRect().left) < 14 }, d, { timeout: 9000 }).catch(() => {})
  const dinner = () => p.evaluate(() => { const e = document.querySelector('.dinner'), d = [...document.querySelectorAll('.day')].findIndex((x) => Math.abs(x.getBoundingClientRect().left - e.getBoundingClientRect().left) < 30); return [getComputedStyle(e).opacity > 0.9, d] })
  await go(p, '.talk', 0.1); const a = await dinner(); await go(p, '.talk', 1.1); await land(2); const b = await dinner(); await go(p, '.talk', 2); await land(1); const c = await dinner()
  is('dinner goes on Saturday, then moves to Friday', !a[0] && b[0] && b[1] === 2 && c[1] === 1, [a, b, c])
  await go(p, '.safe'); await p.waitForTimeout(800); is('the pointer rests on Yes', await tip(p, '.yes'))
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(900); await p.click('.acts a[href="#try"]'); await p.waitForTimeout(350); const y = await p.evaluate(() => scrollY); await p.waitForTimeout(4700)
  is('Try it here first glides there slowly', y < 250 && Math.abs(await topOf(p, '#try')) < 5, [y, await topOf(p, '#try')])
  await p.click('.nav a[href="#learn"]'); await p.waitForTimeout(4700); is('the menu takes you there', Math.abs(await topOf(p, '#learn')) < 5)
}
async function desk() {
  const p = await open({ viewport: { width: 1440, height: 900 } }); await see(p, '.desk-pane')
  is('all three windows can be seen', await p.evaluate(() => { const b = [...document.querySelectorAll('.desk .app')].map((e) => e.getBoundingClientRect()).sort((a, b) => a.left - b.left); return b.length === 3 && b[0].right <= b[1].left && b[1].right <= b[2].left }))
  await p.click('.idea:nth-child(2)'); await p.waitForFunction(() => /Taxi/.test(document.querySelector('.desk').innerText), null, { timeout: 25000 }).catch(() => {}); is('Flick fills in the receipts', /Taxi/.test(await words(p, '.desk')))
  await p.click('.idea:nth-child(3)'); await p.waitForFunction(() => /Needs approval/i.test(document.querySelector('.desk').innerText), null, { timeout: 25000 }).catch(() => {}); is('and asks before it sends', /Needs approval/i.test(await words(p, '.desk')), (await words(p, '.desk')).slice(0, 200))
}
async function pressing() {
  const p = await open({ viewport: { width: 1440, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] })
  await see(p, '.prefs'); is('note one is on Display', await tip(p, '.prefs-side button:nth-of-type(2)')); await p.click('.prefs-side button:nth-of-type(2)'); await p.waitForTimeout(700); await p.click('.sizes button:nth-of-type(3)'); await p.waitForTimeout(700); is('the words get bigger', (await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.sample')).fontSize))) > 23)
  await p.click('.done'); await p.waitForTimeout(500); is('and the notes finish', /That’s it/.test(await words(p, '.guide'))); await p.click('.guide .again'); await p.waitForTimeout(500); is('and can start again', /Open Display/.test(await words(p, '.guide')))
  await see(p, '.row-five'); await p.click('.one:nth-child(4) .one-pill'); await p.waitForTimeout(1300); is('the pointer goes to the Flick you press', await tip(p, '.one:nth-child(4)')); await p.waitForTimeout(6000); is('and the jobs get done', /Added 8|Renamed 3/.test(await words(p, '.row-five')) || (await p.locator('.dots i[data-on]').count()) > 8)
  await see(p, '.letter'); is('nothing is sent at first', !(await p.locator('.ours[data-sent]').count())); await p.click('.yesno span button:first-child'); await p.waitForTimeout(500); is('No leaves it alone', /Left it for you/.test(await words(p, '.consent')) && !(await p.locator('.ours[data-sent]').count())); await p.click('.yesno .again'); await p.waitForTimeout(500); await p.click('.yes'); await p.waitForTimeout(500); is('Yes sends it', (await p.locator('.ours[data-sent]').count()) === 1)
  await see(p, '.ways-boxes'); await p.click('.way:has-text("Mac")'); await p.waitForTimeout(500); await p.click('.copy'); is('the line copies exactly', (await p.evaluate(() => navigator.clipboard.readText())) === 'curl -fsSL https://flick.inkwork.studio/mac.txt | bash')
  is('the Mac line can be read first', /\/Flick\/blob\/[\w.-]+\/install\.sh$/.test(await p.locator('.way-box:not([inert]) .needs a').getAttribute('href')))
  await p.click('.way:has-text("Windows")'); await p.waitForTimeout(600); const pc = p.locator('.way-box:not([inert])'); await pc.locator('.copy').click(); await p.waitForTimeout(300)
  is('the Windows line copies exactly', (await p.evaluate(() => navigator.clipboard.readText())) === 'irm https://flick.inkwork.studio/windows.txt | iex'); is('and it is the one shown', (await pc.locator('code').innerText()) === 'irm https://flick.inkwork.studio/windows.txt | iex')
  is('the Windows line can be read first', /\/Flick\/blob\/[\w.-]+\/Windows\/Install\.ps1$/.test(await pc.locator('.needs a').getAttribute('href')))
  const page = await p.content(); is('nothing on the page downloads a file', !(await p.locator('a').evaluateAll((all) => all.map((a) => a.href).filter((h) => /\.(exe|zip|dmg|pkg|msi)\b|releases\/download/i.test(h)))).length); is('and nothing tells you to get past a warning', !/run anyway|protected your PC|more info/i.test(page))
  await see(p, '.questions'); await p.click('text=Can it get things wrong?'); await p.waitForTimeout(700); is('a question opens', await p.locator('text=Start with jobs you can undo').isVisible())
  await see(p, '.foot-word'); is('the foot links to the rest', (await p.locator('.foot nav a').count()) === 12)
}
const touch = async (p) => { await see(p, '.letter'); await p.tap('.yes'); await p.waitForTimeout(500); is('Yes works by touch', (await p.locator('.ours[data-sent]').count()) === 1) }
await Promise.all([top(), desk(), pressing(), keyboardOnly(), plain(), steady(1440, 900), steady(390, 844), sizes(1024, 768), sizes(768, 1024), sizes(390, 844, true, touch), sizes(320, 640, true)])
await browser.close(); console.log(bad ? bad + ' failed' : 'all good'); process.exit(bad ? 1 : 0)

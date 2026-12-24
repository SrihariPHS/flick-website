// Takes the picture that shows when someone shares the link: node scripts/share.mjs
import { chromium } from 'playwright-core'
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu'] }), p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
await p.goto(process.argv[2] ?? 'http://127.0.0.1:4319/')
await p.addStyleTag({ content: '.nav, .hero-foot { visibility: hidden !important } .hero { min-height: 630px !important; padding-bottom: 0 !important } .hero-foot { margin-top: 0 !important; height: 34px !important } .hero h1 { font-size: 116px !important } .hero-spot { left: 73% !important; top: 21% !important }' })
await p.waitForTimeout(3200); await p.screenshot({ path: 'public/share-2.png' }); await b.close()

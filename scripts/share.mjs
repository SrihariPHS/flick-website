// Takes the picture that shows when someone shares the link: node scripts/share.mjs
import { chromium } from 'playwright-core'
const b = await chromium.launch({ channel: 'chrome' }), p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
await p.goto(process.argv[2] ?? 'http://localhost:4319/')
await p.addStyleTag({ content: '.nav, .hero-foot { visibility: hidden !important } html, body { overflow: hidden } #top { padding: 0 !important } .hero { margin: 0 !important; height: 630px !important; min-height: 0 !important; border-radius: 0 !important } .hero .view-behind .drift, .hero h1 { font-size: 104px !important } .hero-work { top: 56% !important }' })
await p.waitForSelector('.slip'); await p.waitForTimeout(1200); await p.screenshot({ path: 'public/share-3.jpg', type: 'jpeg', quality: 90 }); await b.close()

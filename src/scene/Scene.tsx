import { useEffect, useRef, useState } from 'react'
import { still } from '@/platform'
import { bytes, curve, rgb } from './colour'
import { findPanes, flat } from './panes'
import { COUNT, frag, makeRays, vert, type Box, type Name, type Now } from './rays'
import { makeStage, type Look } from './stage'

/** What the page tells the scene: how loud the voice is, and whether the gate is open. */
export const say = { voice: 0, open: false }
let beat = 0
/** The pointer presses, and the rays jump. */
export const tap = () => { beat = 1 }

type Act = { shape: Name; ground: number[][]; glow: number[]; glow2: number[] }
const c = (...x: string[]) => x.map(rgb)
// A day, from morning to night and round to morning. Each is: foot, top, first light, second light.
const morning = c('#3fb4ff', '#b2e4ff', '#86d3ff', '#d3ccff'), noon = c('#2a63ff', '#0c22b4', '#2f82ff', '#5a4dff'), pale = c('#a9ddff', '#dceeff', '#c3e6ff', '#e3d8ff'), late = c('#ffc4e2', '#cbbcff', '#f3c6ff', '#a9d2ff'), dusk = c('#ff9dc4', '#a99bff', '#ffb9d6', '#86acff'), night = c('#2430d8', '#080c52', '#4338ff', '#1650f0'), dawn = c('#ffc9e0', '#a5dcff', '#ffd9ea', '#c9d0ff')
const acts = (a: number): Record<string, Act> => ({
  burst: { shape: 'burst', ground: morning, glow: [a * 0.4, 0.1, 0.8, 0.8], glow2: [-a * 0.6, 0.7, 0.7, 0.7] },
  voice: { shape: 'voice', ground: noon, glow: [0, -0.5, 0.8, 0.8], glow2: [a * 0.6, 0.6, 0.7, 0.7] },
  halo: { shape: 'halo', ground: pale, glow: [0, 0.2, 0.9, 0.8], glow2: [a * 0.5, -0.5, 0.7, 0.8] },
  ring: { shape: 'ring', ground: late, glow: [a * 0.3, 0, 0.8, 0.8], glow2: [-a * 0.5, 0.5, 0.7, 0.8] },
  five: { shape: 'five', ground: dusk, glow: [0, 0, 0.9, 0.8], glow2: [-a * 0.5, 0.5, 0.7, 0.8] },
  gate: { shape: 'gate', ground: night, glow: [0, 0.1, 0.7, 0.8], glow2: [a * 0.5, -0.6, 0.7, 0.7] },
  rise: { shape: 'rise', ground: dawn, glow: [0, -0.5, 0.8, 0.8], glow2: [a * 0.5, 0.5, 0.7, 0.8] },
  calm: { shape: 'halo', ground: dawn, glow: [0, -0.2, 0.8, 0.8], glow2: [a * 0.5, 0.5, 0.7, 0.8] },
  dot: { shape: 'dot', ground: morning, glow: [0, 0.2, 0.8, 0.7], glow2: [-a * 0.5, 0.6, 0.7, 0.8] },
})
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const list = (a: number[], b: number[], t: number) => a.map((x, i) => mix(x, b[i], t))
const smooth = (t: number) => t * t * (3 - 2 * t)
const shown = (e: Element) => e.getClientRects().length > 0

/** The rays behind the page and the pointer in front of it. Each section names the act it wants and marks what the pointer should
 *  be on. Scrolling carries both from one to the next. */
export function Scene() {
  const canvas = useRef<HTMLCanvasElement>(null), hand = useRef<HTMLDivElement>(null)
  const [plain, setPlain] = useState(false)
  useEffect(() => {
    const el = canvas.current!, arrow = hand.current!
    let stage: ReturnType<typeof makeStage> = null
    try { stage = makeStage(el, { count: COUNT, along: 25, across: 22, even: true, tint: 0.6, vert, frag }) } catch { /* drawn without it below */ }
    if (!stage) setPlain(true)
    const flock = makeRays(), n: Now = { x: 0, y: 0, beat: 0, voice: 0, open: 0, five: [], frame: [0, 0, 0.6, 0.5], sun: [0, -0.4, 0.9, 0.9] }
    let marks: { act: string; top: number }[] = [], frame = 0, before = 0, clock = 6, lastY = -1, push = 0
    const measure = () => { marks = [...document.querySelectorAll<HTMLElement>('[data-act]')].filter((s) => !('small' in s.dataset) || innerWidth <= 860).map((s) => ({ act: s.dataset.act!, top: s.getBoundingClientRect().top + scrollY })); lastY = -1 }
    const seen = new ResizeObserver(measure); seen.observe(document.body); measure()
    const panes = stage && findPanes(), wide = matchMedia('(min-width: 861px)')
    if (panes) { wide.addEventListener('change', panes.recheck); document.documentElement.dataset.glass = 'true'; if (flat) document.documentElement.dataset.flat = 'true' }
    stage?.palette(bytes(curve(['#1420ad', '#2456ff', '#2f9dff', '#8fdcff', '#d9e6ff', '#ffc0e0', '#ff78b4'])))

    // Where the pointer rests in each act. When its mark changes, it slides over from where it was.
    const held: Record<string, { el: Element; x: number; y: number; dx: number; dy: number; size: number }> = {}
    const spot = (act: string, w: number, dt: number) => {
      const all = [...document.querySelectorAll<HTMLElement>(`[data-hand="${act}"]`)].filter(shown), to = all.at(-1); if (!to) return null
      const b = to.getBoundingClientRect(), x = b.left + b.width * +(to.dataset.x ?? 0.5), y = b.top + b.height * +(to.dataset.y ?? 0.5), size = +(to.dataset.size ?? 90) * (+(to.dataset.size ?? 90) > 160 ? Math.min(1, innerHeight / 860) * (w < 861 ? 0.52 : 1) : w < 861 ? 0.62 : 1), was = held[act]
      const p = (held[act] = was ?? { el: to, x, y, dx: 0, dy: 0, size })
      if (was && was.el !== to) { p.dx += p.x - x; p.dy += p.y - y; p.el = to }
      const ease = still ? 0 : Math.exp(-dt * 6.5); p.dx *= ease; p.dy *= ease; p.x = x; p.y = y; p.size += (size - p.size) * (1 - ease)
      return { x: x + p.dx, y: y + p.dy, size: p.size }
    }
    const go = (now: number) => {
      frame = requestAnimationFrame(go)
      if (before) stage?.pace(now - before)
      const dt = Math.min(1 / 30, (now - before) / 1000 || 1 / 60); before = now
      const w = document.documentElement.clientWidth, h = stage ? stage.size()[1] : innerHeight, a = w / h, y = scrollY
      if (still && y === lastY && Math.abs(n.open - +say.open) < 0.002) return
      lastY = y
      if (!still) clock += dt
      n.voice += (say.voice - n.voice) * (1 - Math.exp(-dt * (say.voice > n.voice ? 12 : 4)))
      n.open = still ? +say.open : n.open + (+say.open - n.open) * (1 - Math.exp(-dt * 2.6))
      push += (beat - push) * (1 - Math.exp(-dt * 26)); beat *= Math.exp(-dt * 7); n.beat += (push - n.beat) * (1 - Math.exp(-dt * 11))
      let j = 0, k = 0
      for (let i = 1; i < marks.length; i++) { const s = (y - (marks[i].top - h)) / (h * 0.8); if (s > 0) { j = i; k = Math.min(1, s) } }
      const all = acts(a), from = marks[Math.max(0, j - 1)]?.act ?? 'burst', to = marks[j]?.act ?? 'burst', A = all[j ? from : to], B = all[to], e = j ? smooth(k) : 1
      // the pointer
      const p = spot(j ? from : to, w, dt), q = spot(to, w, dt), one = p ?? q, two = q ?? p
      if (one && two) {
        const m = e, x = mix(one.x, two.x, m), Y = mix(one.y, two.y, m), size = mix(p ? one.size : 0, q ? two.size : 0, m), press = 1 - push * 0.16
        arrow.style.transform = `translate3d(${x.toFixed(2)}px,${Y.toFixed(2)}px,0) rotate(${(Math.sin(Math.PI * m) * (j ? -16 : 0)).toFixed(2)}deg) scale(${((size / 100) * press).toFixed(4)})`
        arrow.style.visibility = size < 3 ? 'hidden' : 'visible'
        n.x = (x / w * 2 - 1) * a; n.y = 1 - (2 * Y) / h
      } else arrow.style.visibility = 'hidden'
      if (!stage) return
      const spots = document.querySelectorAll<HTMLElement>('[data-five]'); n.five = [...spots].map((s) => { const b = s.getBoundingClientRect(); return [((b.left + b.width / 2) / w * 2 - 1) * a, 1 - (2 * (b.top + b.height / 2)) / h] })
      const box = (name: string, now: Box): Box => { const b = document.querySelector(`[data-box="${name}"]`)?.getBoundingClientRect(); return b ? [((b.left + b.width / 2) / w * 2 - 1) * a, 1 - (2 * (b.top + b.height / 2)) / h, b.width / h, b.height / h] : now }
      n.frame = box('frame', n.frame)
      // The sun's middle is the foot of the heading, and it is as big as the heading is.
      const [sx, sy, sw, sh] = box('sun', n.sun); n.sun = [sx, sy - sh, sw * (w < 861 ? 1.22 : 1.3), sh * 2 + (w < 861 ? 0.16 : 0.1)]
      if (still) for (let r = 0; r < 90; r++) flock.step(A.shape, B.shape, j ? k : 0, a, clock, n, 1 / 30)
      else flock.step(A.shape, B.shape, j ? k : 0, a, clock, n, dt)
      const sway = j && A.shape !== B.shape ? Math.sin(Math.PI * e) : 0
      const look: Look = { blur: sway * 0.3, fade: 1, roll: 0, glow: list(A.glow, B.glow, e), glow2: list(A.glow2, B.glow2, e), ground: A.ground.map((g, i) => list(g, B.ground[i], e)), tilt: [sway * 0.12, 0] }
      stage.draw(flock.now, look, clock, panes!.seen(h))
    }
    const lost = (e: Event) => { e.preventDefault(); stage = null; delete document.documentElement.dataset.glass; delete document.documentElement.dataset.flat; setPlain(true) }
    el.addEventListener('webglcontextlost', lost)
    // Starts a moment late, so in every frame the page has already scrolled when the scene is drawn.
    const late = setTimeout(() => { frame = requestAnimationFrame(go) }, 0)
    return () => { clearTimeout(late); cancelAnimationFrame(frame); seen.disconnect(); panes?.stop(); if (panes) wide.removeEventListener('change', panes.recheck); el.removeEventListener('webglcontextlost', lost); stage?.free() }
  }, [])
  return (
    <>
      <div className="scene" data-plain={plain || undefined} aria-hidden="true"><canvas ref={canvas} /></div>
      {/* the pointer from Flick's icon; its tip is at 0, 0 */}
      <div ref={hand} className="hand" aria-hidden="true"><svg viewBox="458 460 236 348" width="100" height="147"><path d="M475 487C474 459 501 449 521 468L681 620C701 639 692 660 667 663L623 668C615 669 611 672 614 679L647 755C666 801 598 830 578 784L546 707C543 700 540 699 534 705L500 735C480 753 456 740 458 713Z" /></svg></div>
    </>
  )
}

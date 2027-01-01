import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { clamp, still } from '@/platform'
import { photograph } from './gl'

/** Where the visitor is looking. Every picture leans the same way, and only ever gently. */
const look = { x: 0, y: 0, tx: 0, ty: 0 }
if (!still && matchMedia('(pointer: fine)').matches) addEventListener('pointermove', (e) => { look.tx = e.clientX / innerWidth - 0.5; look.ty = e.clientY / innerHeight - 0.5 }, { passive: true })
type Tick = (now: number) => void
const views = new Set<Tick>()
let running = 0
const loop = (now: number) => { look.x += (look.tx - look.x) * 0.045; look.y += (look.ty - look.y) * 0.045; views.forEach((v) => v(now)); running = views.size ? requestAnimationFrame(loop) : 0 }
const join = (v: Tick) => { views.add(v); if (!running) running = requestAnimationFrame(loop); return () => { views.delete(v) } }

/** Anything that should move with the pictures: how far it goes, in pixels, from one side of the screen to the other. */
export function Drift({ x = 0, y = 0, children, className }: { x?: number; y?: number; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (still) return
    const el = ref.current!; let leave: (() => void) | undefined
    const io = new IntersectionObserver(([e]) => { leave?.(); leave = e.isIntersecting ? join(() => { el.style.transform = `translate3d(${(look.x * x).toFixed(2)}px,${(look.y * y).toFixed(2)}px,0)` }) : undefined }, { rootMargin: '30%' })
    io.observe(el); return () => { leave?.(); io.disconnect() }
  }, [x, y])
  return <span ref={ref} className={`drift ${className ?? ''}`}>{children}</span>
}

const AIR: [number, number, number] = [0.86, 0.9, 0.95]
export type ViewProps = {
  name: string; alt?: string
  /** Which part of the picture stays in view when it is cropped, from 0 to 1. */
  x?: number; y?: number
  /** How far near things move against far ones, how much mist drifts, and what colour the air is. */
  depth?: number; haze?: number; air?: [number, number, number]
  className?: string; style?: CSSProperties
  /** Stands between the far part of the picture and the near part. */
  behind?: ReactNode; children?: ReactNode
}
export function View({ name, alt = '', x = 0.5, y = 0.5, depth = 0.03, haze = 0.3, air = AIR, className = '', style, behind, children }: ViewProps) {
  const box = useRef<HTMLDivElement>(null), back = useRef<HTMLCanvasElement>(null), near = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    let on = true, leave: (() => void) | undefined, last = 0, key = '', since = 0
    const small = Math.min(innerWidth, screen.width) < 700, slow = matchMedia('(pointer: coarse)').matches ? 32 : 0
    const layers: { c: HTMLCanvasElement; p: NonNullable<Awaited<ReturnType<typeof photograph>>> }[] = []
    const el = box.current!, canvases = [back.current!, near.current].filter((c): c is HTMLCanvasElement => !!c)
    const tick: Tick = (now) => {
      if (now - last < slow) return
      last = now
      const r = el.getBoundingClientRect(), dpr = Math.min(devicePixelRatio, small ? 2 : 1.5), w = Math.round(r.width * dpr), h = Math.round(r.height * dpr)
      if (!w || !h) return
      since ||= now; const settle = still ? 1 : 1 - (1 - clamp((now - since) / 2800)) ** 4 // the first look draws slowly back
      const pass = clamp((innerHeight - r.top) / (innerHeight + r.height)) - 0.5
      const lens: number[] = [], round: number[] = []
      el.querySelectorAll<HTMLElement>('[data-lens]').forEach((e) => { const b = e.getBoundingClientRect(); lens.push((b.left - r.left) * dpr, (b.top - r.top) * dpr, b.width * dpr, b.height * dpr); round.push(parseFloat(getComputedStyle(e).borderTopLeftRadius) * dpr) })
      while (lens.length < 8) lens.push(0); while (round.length < 2) round.push(0)
      const now_ = still ? [w, h, lens.map(Math.round)].join() : ''
      if (still && now_ === key) return
      key = now_
      for (const { c, p } of layers) {
        if (c.width !== w || c.height !== h) { c.width = w; c.height = h }
        // Cover the frame with a little to spare, so the picture can move without showing its edge.
        const spare = 1.07 + (1 - settle) * 0.17, k = r.width / r.height, sx = Math.min(1, k / p.ratio) / spare, sy = Math.min(1, p.ratio / k) / spare
        const left = (1 - sx) * x, top = (1 - sy) * y
        const px = still ? 0 : look.x * depth * -0.55, py = still ? 0 : look.y * depth * -0.35 - pass * depth * 1.5
        p.draw({ fit: [clamp(left + px * 0.25, 0, 1 - sx), clamp(top + py * 0.3, 0, 1 - sy), sx, sy], shift: [px, py], time: still ? 40 : now / 1000, lens: lens.slice(0, 8), round: round.slice(0, 2), haze: still ? haze * 0.6 : haze, air })
      }
    }
    const io = new IntersectionObserver(([e]) => { leave?.(); leave = e.isIntersecting ? join(tick) : undefined }, { rootMargin: '12%' })
    Promise.all(canvases.map((c) => photograph(c, name, c === near.current, small))).then((made) => {
      if (!on || made.some((p) => !p)) return
      made.forEach((p, i) => layers.push({ c: canvases[i], p: p! }))
      tick(performance.now()); el.dataset.live = ''; io.observe(el)
    }).catch(() => {}) // the plain picture stays
    return () => { on = false; leave?.(); io.disconnect() }
  }, [name, x, y, depth, haze, air])
  return (
    <div ref={box} className={`view ${className}`} style={{ ...style, '--at': `${x * 100}% ${y * 100}%` } as CSSProperties}>
      <picture className="view-pic"><source media="(max-width: 699px)" srcSet={`./view/${name}-s.webp`} /><img src={`./view/${name}.webp`} alt={alt} draggable={false} /></picture>
      <canvas ref={back} className="view-live" aria-hidden="true" />
      {behind && <><div className="view-behind">{behind}</div><i className="view-near" style={{ backgroundImage: `url(./view/${name}.webp)`, maskImage: `url(./view/${name}-front.webp)` }} aria-hidden="true" /><canvas ref={near} className="view-live view-front" aria-hidden="true" /></>}
      {children}
    </div>
  )
}

import { useEffect, useId, useRef, useState } from "react"
import { clamp, still } from "@/platform"

/* The page's scenery: three wide hills with contour lines, one behind the other, on a scene 1600 by 1000.
   Each one turns about its own centre as you scroll, so its curve holds still while its markings travel along it, and it leans with the pointer.
   Each is drawn once and only ever turned or slid. The graphics card does that, and nothing runs while the page is still. */

type Hill = { x: number; y: number; r: number; turn: number; lift: number; lean: number; ink: number; riders: number[] }
const hills: Hill[] = [
  { x: 1180, y: 2300, r: 1920, turn: 5, lift: 24, lean: 5, ink: 0.19, riders: [] },
  { x: 330, y: 2790, r: 2120, turn: -7, lift: 56, lean: 11, ink: 0.25, riders: [-4, 7.5, 17] },
  { x: 1420, y: 3560, r: 2640, turn: 8, lift: 92, lean: 19, ink: 0.29, riders: [-17, -7, 2.5] },
]
/** From just off the left of the scene to just off the right, along a circle. */
const arc = ({ x, y, r }: Hill, by = 0) => {
  const R = r - by, from = Math.max(-320, x - R * 0.98), to = Math.min(1920, x + R * 0.98), at = (v: number) => (y - Math.sqrt(R * R - (v - x) ** 2)).toFixed(1)
  return `M${from.toFixed(1)} ${at(from)}A${R} ${R} 0 0 1 ${to.toFixed(1)} ${at(to)}`
}
const contours = Array.from({ length: 14 }, (_, i) => 10 + i * 12.6 + i * i * 1.33)
const drawn = hills.map((h) => ({
  body: `${arc(h)}V1500H-320Z`,
  lines: contours.map((by) => arc(h, by)),
  dial: arc(h, 58),
  riders: h.riders.map((a, i) => { const R = h.r - contours[[2, 5, 1][i]], k = (a * Math.PI) / 180; return [h.x + R * Math.sin(k), h.y - R * Math.cos(k)] }),
}))

/** `rise` lifts the hills further, for a scene that stays on screen a while. */
export function Hills({ className = "", bare, rise = 1 }: { className?: string; bare?: boolean; rise?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const id = useId()
  const [seen, setSeen] = useState(still)
  useEffect(() => {
    if (still) return
    const el = ref.current!, parts = [...el.children] as HTMLElement[], room = el.closest("section") ?? el
    let raf = 0, on = false, top = 0, tall = 1, last = 0
    const to = { p: 0, x: 0, y: 0 }, now = { p: -1, x: 0, y: 0 }
    const measure = () => {
      const r = room.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight, k = Math.max(w / 1600, h / 1000)
      top = r.top + scrollY; tall = r.height
      hills.forEach((hill, i) => { parts[i].style.transformOrigin = `${w / 2 + (hill.x - 800) * k}px ${h / 2 + (hill.y - 500) * k}px` })
    }
    const step = (time: number) => {
      const k = 1 - Math.exp(-clamp(time - last, 0, 50) / 170)
      last = time
      to.p = clamp((scrollY + innerHeight - top) / (tall + innerHeight))
      if (now.p < 0) now.p = to.p
      now.p += (to.p - now.p) * k; now.x += (to.x - now.x) * k; now.y += (to.y - now.y) * k
      hills.forEach(({ turn, lift, lean }, i) => { parts[i].style.transform = `translate3d(0,${((0.5 - now.p) * lift * rise + now.y * lean * 0.6).toFixed(2)}px,0) rotate(${((0.5 - now.p) * turn + now.x * lean * 0.03).toFixed(4)}deg)` })
      raf = on && Math.abs(to.p - now.p) * 300 + Math.abs(to.x - now.x) * 20 + Math.abs(to.y - now.y) * 20 > 0.15 ? requestAnimationFrame(step) : 0
    }
    const go = () => { if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(step) } }
    const point = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; to.x = (e.clientX / innerWidth) * 2 - 1; to.y = (e.clientY / innerHeight) * 2 - 1; go() }
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; el.classList.toggle("live", on); if (on) setSeen(true); measure(); go() })
    const ro = new ResizeObserver(() => { measure(); go() })
    io.observe(el); ro.observe(el); ro.observe(document.body)
    addEventListener("scroll", go, { passive: true }); addEventListener("pointermove", point, { passive: true })
    return () => { io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); removeEventListener("scroll", go); removeEventListener("pointermove", point) }
  }, [rise])
  return (
    <div ref={ref} aria-hidden className={`hills pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] ${seen ? "" : "waiting"} ${className}`}>
      {hills.map((h, i) => (
        <div key={i} className="absolute inset-0">
          <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" className={`hill hill-${i} size-full overflow-visible`} style={{ animationDelay: `${i * 0.14}s` }} fill="none">
            {!bare && <><linearGradient id={id + i} gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={h.y - h.r} y2={1000}><stop className="hill-top" /><stop offset={1} className="hill-low" /></linearGradient><path d={drawn[i].body} fill={`url(#${id + i})`} /></>}
            <g stroke="currentColor">{drawn[i].lines.map((d, n) => <path key={n} d={d} strokeOpacity={h.ink * (1 - n / 14.5)} />)}</g>
            {/* Fine marks, like the edge of a dial, with a longer one every fifth. */}
            <path d={drawn[i].dial} stroke="currentColor" strokeWidth={7} strokeDasharray="1.1 14.9" strokeOpacity={h.ink * 1.5} />
            <path d={drawn[i].dial} stroke="currentColor" strokeWidth={15} strokeDasharray="1.5 78.5" strokeOpacity={h.ink * 2} />
            {!bare && drawn[i].riders.map(([x, y], n) => <g key={n}><circle cx={x} cy={y} r={11} stroke="currentColor" strokeOpacity={h.ink * 1.8} /><circle cx={x} cy={y} r={4} className="rider" /></g>)}
          </svg>
        </div>
      ))}
    </div>
  )
}

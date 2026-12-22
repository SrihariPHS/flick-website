import { useEffect, useRef, useState } from "react"
import { animate, motion, useMotionValue, useSpring } from "motion/react"
import { still, useWidth } from "@/platform"
import { Pointer, Rays } from "./Pointer"

/* Flick's own pointer comes down the page with you. It rests by whatever each part is about ([data-guide="x y"], as shares of
   that element), follows a little behind the scroll, and presses when it gets somewhere new. */
export function Guide() {
  const phone = useWidth() < 760
  const soft = { stiffness: 58, damping: 17, mass: 1 }
  const [x, y] = [useMotionValue(-60), useMotionValue(-60)]
  const [sx, sy] = [useSpring(x, soft), useSpring(y, soft)]
  const on = useMotionValue(0)
  const [k, setK] = useState(1)
  const at = useRef<Element | null>(null)
  useEffect(() => {
    if (still) return
    let raf = 0, timer = 0, came = 0
    const press = () => { const c = animate(0, 1, { duration: 0.6, ease: "easeOut", onUpdate: setK }); return c }
    const look = () => {
      raf = 0
      const h = innerHeight
      let best: { el: Element; r: DOMRect; far: number } | undefined
      for (const el of document.querySelectorAll("[data-guide]")) {
        const r = el.getBoundingClientRect()
        if (!r.width || r.bottom < 30 || r.top > h - 30) continue
        const far = Math.abs(r.top + r.height * 0.5 - h * 0.42)
        if (!best || far < best.far) best = { el, r, far }
      }
      if (!best) { if (on.get()) animate(on, 0, { duration: 0.4 }); at.current = null; return }
      const [fx, fy] = best.el.getAttribute("data-guide")!.split(" ").map(Number)
      const to = { x: Math.max(6, Math.min(document.documentElement.clientWidth - 34, best.r.left + best.r.width * fx)), y: best.r.top + best.r.height * fy }
      if (!at.current) { x.jump(to.x); y.jump(to.y + 40); sx.jump(to.x); sy.jump(to.y + 40); animate(on, 1, { duration: 0.6 }) }
      x.set(to.x)
      y.set(to.y)
      if (at.current !== best.el) { at.current = best.el; clearTimeout(came); came = window.setTimeout(press, 620) }
    }
    const soon = () => { raf ||= requestAnimationFrame(look) }
    const start = setTimeout(() => { soon(); timer = window.setInterval(soon, 200) }, 1400)
    addEventListener("scroll", soon, { passive: true })
    addEventListener("resize", soon)
    return () => { cancelAnimationFrame(raf); clearTimeout(start); clearInterval(timer); clearTimeout(came); removeEventListener("scroll", soon); removeEventListener("resize", soon) }
  }, [on, sx, sy, x, y])
  if (still) return null
  const press = k < 0.35 ? Math.sin((k / 0.35) * Math.PI) : 0
  return <motion.div aria-hidden className="pointer-events-none fixed left-0 top-0 z-40" style={{ x: sx, y: sy, opacity: on }}><Rays k={k} size={phone ? 20 : 26} /><Pointer size={phone ? 19 : 25} press={press} /></motion.div>
}

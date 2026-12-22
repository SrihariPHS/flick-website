import { useEffect, useRef, useState } from "react"

export const onWindows = /Win/i.test(navigator.platform)
export const enter = onWindows ? "Enter" : "Return"
export const still = matchMedia("(prefers-reduced-motion: reduce)").matches

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
export const ease = (t: number, a: number, b: number) => {
  const k = clamp((t - a) / (b - a))
  return k * k * (3 - 2 * k)
}

export function useWidth() {
  const [w, set] = useState(innerWidth)
  useEffect(() => {
    const on = () => set(innerWidth)
    addEventListener("resize", on)
    return () => removeEventListener("resize", on)
  }, [])
  return w
}

/** Seconds that only pass while the element is on screen and `running`. */
export function useClock(running: boolean, start = 0, amount = 0.35) {
  const ref = useRef<HTMLDivElement>(null)
  const [t, setT] = useState(start)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: amount })
    io.observe(ref.current!)
    return () => io.disconnect()
  }, [amount])
  useEffect(() => {
    if (!running || !seen) return
    let raf = 0
    let last = performance.now()
    // The demos look the same at 30 pictures a second, and a phone has better things to do with the rest.
    const every = matchMedia("(pointer: coarse)").matches ? 30 : 0
    const loop = (now: number) => {
      if (now - last < every) { raf = requestAnimationFrame(loop); return }
      // Worked out here, not inside the update: React may run that later, when `last` has moved on.
      const gone = Math.min(0.1, Math.max(0, now - last) / 1000)
      last = now
      setT((v) => v + gone)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [running, seen])
  return { ref, t, setT, seen }
}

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
export function useClock(running: boolean, start = 0) {
  const ref = useRef<HTMLDivElement>(null)
  const [t, setT] = useState(start)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 })
    io.observe(ref.current!)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!running || !seen) return
    let raf = 0
    let last = performance.now()
    const loop = (now: number) => {
      setT((v) => v + Math.min(0.1, (now - last) / 1000))
      last = now
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [running, seen])
  return { ref, t, setT, seen }
}

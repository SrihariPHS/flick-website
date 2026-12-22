import { createContext, useContext, useEffect, type ReactNode } from "react"
import { motion, useMotionValue, useSpring, useTransform, type MotionStyle, type MotionValue } from "motion/react"
import { still } from "@/platform"

/* Things at different distances. Near layers slide further than far ones as the mouse moves and as the section arrives. */

type Space = { x: MotionValue<number>; y: MotionValue<number>; near: MotionValue<number> }
const Around = createContext<Space | null>(null)
const slow = { stiffness: 42, damping: 20, mass: 1.1 }

export function Depth({ children, spread, className }: { children: ReactNode; /** 0 as it arrives, 1 in place. */ spread?: MotionValue<number>; className?: string }) {
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const one = useMotionValue(1)
  const x = useSpring(mx, slow)
  const y = useSpring(my, slow)
  useEffect(() => {
    if (still) return
    const on = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      mx.set((e.clientX / innerWidth - 0.5) * 2)
      my.set((e.clientY / innerHeight - 0.5) * 2)
    }
    addEventListener("pointermove", on, { passive: true })
    return () => removeEventListener("pointermove", on)
  }, [mx, my])
  return <Around.Provider value={{ x, y, near: spread ?? one }}><div className={className}>{children}</div></Around.Provider>
}

/** `z` is how near it is, from 0 to about 150. */
export function Layer({ z, children, className, style, glass, white }: { z: number; children?: ReactNode; className?: string; style?: MotionStyle; glass?: boolean; white?: number }) {
  const { x, y, near } = useContext(Around)!
  const dx = useTransform(x, (v) => v * z * 0.09)
  const dy = useTransform(() => y.get() * z * 0.06 + (1 - near.get()) * z * 0.9)
  return <motion.div data-glass={glass ? "" : undefined} data-white={white} className={className} style={{ ...style, x: dx, y: dy }}>{children}</motion.div>
}

import { createContext, useContext, useEffect, type ReactNode } from "react"
import { motion, useMotionValue, useSpring, useTransform, type MotionStyle, type MotionValue } from "motion/react"
import { still } from "@/platform"

/* Things at different distances. A Depth is the space; each Layer stands off its back wall. The space leans a little
   towards the mouse, slowly, so near things pass in front of far ones. */

const Spread = createContext<MotionValue<number> | null>(null)
const slow = { stiffness: 45, damping: 20, mass: 1.1 }

export function Depth({ children, spread, turn = 5, className, style }: { children: ReactNode; /** 0 is flat against the wall, 1 is fully apart. */ spread?: MotionValue<number>; turn?: number; className?: string; style?: MotionStyle }) {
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
  const rotateY = useTransform(x, (v) => v * turn)
  const rotateX = useTransform(y, (v) => -v * turn * 0.7)
  return (
    <Spread.Provider value={spread ?? one}>
      <div className={className} style={{ perspective: 1500 }}>
        <motion.div className="deep3d size-full" style={{ rotateX, rotateY, ...style }}>{children}</motion.div>
      </div>
    </Spread.Provider>
  )
}

export function Layer({ z, children, className, style }: { z: number; children?: ReactNode; className?: string; style?: MotionStyle }) {
  const k = useContext(Spread)!
  return <motion.div className={className} style={{ ...style, z: useTransform(k, (v) => v * z) }}>{children}</motion.div>
}

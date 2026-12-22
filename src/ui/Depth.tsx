import { useEffect, type ReactNode } from "react"
import { motion, useMotionValue, useSpring, useTransform } from "motion/react"
import { still } from "@/platform"

/* Where you are looking from. Near things shift more than far ones as the mouse moves, slowly and never by much. */
const [mx, my] = [{ v: 0 }, { v: 0 }]
const seen = new Set<() => void>()
if (!still) addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse") return; mx.v = (e.clientX / innerWidth - 0.5) * 2; my.v = (e.clientY / innerHeight - 0.5) * 2; seen.forEach((f) => f()) }, { passive: true })

/** `z` is how many pixels it moves at the edge of the screen. */
export function Layer({ z, children, className, style }: { z: number; children: ReactNode; className?: string; style?: React.CSSProperties }) {
  const [x, y] = [useMotionValue(0), useMotionValue(0)]
  useEffect(() => { const f = () => { x.set(mx.v); y.set(my.v) }; seen.add(f); return () => { seen.delete(f) } }, [x, y])
  const slow = { stiffness: 40, damping: 18, mass: 1.1 }
  const [sx, sy] = [useSpring(x, slow), useSpring(y, slow)]
  const tx = useTransform(sx, (v) => -v * z), ty = useTransform(sy, (v) => -v * z * 0.6)
  return <motion.div className={className} style={{ ...style, x: tx, y: ty }}>{children}</motion.div>
}

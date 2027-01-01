import { useRef, type ReactNode } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { still } from '@/platform'

/** A picture that opens as it arrives: it starts as a smaller window and reaches the edges by the time you are there. */
export function Open({ children, className = '' }: { children: ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null), { scrollYProgress: p } = useScroll({ target: box, offset: ['start end', 'start 12%'] })
  const clipPath = useTransform(p, (v) => { const k = (1 - v) ** 1.6; return k < 0.001 ? 'none' : `inset(${k * 9}% ${k * 17}% 0% ${k * 17}% round ${36 + k * 40}px)` })
  return <motion.div ref={box} className={className} style={still ? undefined : { clipPath }}>{children}</motion.div>
}
/** An object that tips up to face you while it comes into view. */
export function Tip({ children, className = '', from = 24 }: { children: ReactNode; className?: string; from?: number }) {
  const box = useRef<HTMLDivElement>(null), { scrollYProgress: p } = useScroll({ target: box, offset: ['start end', 'start 34%'] })
  const k = useTransform(p, (v) => (1 - v) ** 1.8), rotateX = useTransform(k, (v) => v * from), y = useTransform(k, (v) => v * 120), scale = useTransform(k, (v) => 1 - v * 0.12)
  return <div ref={box} className={className} style={{ perspective: 1400 }}><motion.div className="tip-in" style={still ? undefined : { rotateX, y, scale, transformOrigin: '50% 100%' }}>{children}</motion.div></div>
}

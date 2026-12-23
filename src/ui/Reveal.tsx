import { useRef, type ReactNode } from "react"
import { motion, useInView } from "motion/react"
import { still } from "@/platform"

/* beUI’s Scroll Reveal, with two changes. Large panels rise without a blur, which is costly while scrolling. The blur is taken off at the end, because a filter that is still there stops frosted glass inside from seeing the page. */
export function Reveal({ children, className, delay = 0, y = 22, blur = y < 30 ? 10 : 0, id, cascade }: { children: ReactNode; className?: string; delay?: number; blur?: number; y?: number; id?: string; cascade?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.12 })
  return (
    <motion.div ref={ref} id={id} data-cascade={cascade ? (seen ? "on" : "waiting") : undefined} className={className} initial={still ? { opacity: 0 } : { opacity: 0, y, filter: `blur(${blur}px)` }}
      animate={seen ? { opacity: 1, y: 0, filter: "blur(0px)", transitionEnd: { filter: "none", transform: "none" } } : undefined} transition={{ duration: still ? 0.2 : 0.95, ease: [0.16, 1, 0.3, 1], delay }}>{children}</motion.div>
  )
}

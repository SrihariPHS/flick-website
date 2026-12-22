import { useRef, type ReactNode } from "react"
import { motion, useInView } from "motion/react"
import { still } from "@/platform"

/* beUI's Scroll Reveal, with two changes: the glass drawn behind it (glass.ts) fades with it, and the blur is taken off at the
   end, because a filter that is still there stops frosted glass inside from seeing the page. */
export function Reveal({ children, className, delay = 0, blur = 10, y = 22, id, guide }: { children: ReactNode; className?: string; delay?: number; blur?: number; y?: number; id?: string; guide?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.12 })
  return (
    <motion.div ref={ref} id={id} data-reveal data-guide={guide} className={className} initial={still ? { opacity: 0 } : { opacity: 0, y, filter: `blur(${blur}px)` }}
      animate={seen ? { opacity: 1, y: 0, filter: "blur(0px)", transitionEnd: { filter: "none", transform: "none" } } : undefined} transition={{ duration: still ? 0.2 : 0.95, ease: [0.16, 1, 0.3, 1], delay }}>{children}</motion.div>
  )
}

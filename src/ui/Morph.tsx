import { useEffect, useRef, useState, type ReactNode } from "react"
import { motion } from "motion/react"
import { still } from "@/platform"

/** The app's spring for the pill changing shape. */
export const shape = still ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.28, bounce: 0.06 }

/** Glides to the height of whatever is inside it. */
export function Morph({ children }: { children: ReactNode }) {
  const inner = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState<number | "auto">("auto")
  useEffect(() => {
    const ro = new ResizeObserver(() => inner.current && setHeight(inner.current.offsetHeight))
    ro.observe(inner.current!)
    return () => ro.disconnect()
  }, [])
  return <motion.div initial={false} animate={{ height }} transition={shape} className="overflow-hidden"><div ref={inner}>{children}</div></motion.div>
}

import { useEffect, useState } from "react"
import { motion } from "motion/react"
import { page } from "@/page"
import { still, useWidth } from "@/platform"

/* Things to try. They drip out of the pill, and flow back into it when one is pressed, because that is where the work
   happens. They share a group with the pill, so the glass runs together where they touch. */

const tries = ["Press the drop", "Draw a sailboat", "Get the app"]
const flow = { type: "spring", stiffness: 58, damping: 15, mass: 1 } as const

export function Drops() {
  const wide = useWidth() >= 760
  const [out, setOut] = useState(still)
  useEffect(() => {
    const wait = setTimeout(() => setOut(true), 1500)
    const root = document.documentElement
    // The pill says when it is busy; until it is free again the drops stay inside it.
    const mo = new MutationObserver(() => { clearTimeout(wait); setOut(!wide || !root.hasAttribute("data-pill-open")) })
    mo.observe(root, { attributeFilter: ["data-pill-open"] })
    return () => { clearTimeout(wait); mo.disconnect() }
  }, [wide])
  const go = (i: number) => ({ y: out ? 0 : -58, scale: out ? 1 : 0.3, transition: still ? { duration: 0 } : { ...flow, delay: out ? i * 0.13 : i * 0.03 } })
  return (
    <div className="relative mt-3 flex w-[min(408px,100%)] flex-wrap gap-2" inert={!out}>
      {tries.map((t, i) => (
        <motion.button key={t} type="button" data-glass="drops" data-white="0.6" onClick={() => page.ask?.(t)} initial={false} animate={go(i)} whileTap={{ scale: 0.95 }}
          className="glass h-11 flex-1 whitespace-nowrap rounded-full px-3 text-[14px] font-medium">
          <motion.span initial={false} animate={{ opacity: out ? 1 : 0 }} transition={{ duration: 0.4 }}>{t}</motion.span>
        </motion.button>
      ))}
    </div>
  )
}

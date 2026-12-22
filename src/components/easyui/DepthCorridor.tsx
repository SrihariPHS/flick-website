import type { ReactNode } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { still } from "@/platform"

/* EasyUI's Depth Corridor, cut down to what this page needs: the layer you are on is in front, the ones after it wait behind it,
   further away and out of focus, and choosing one brings it forward. The list beside it does the choosing. */
const away = [{ z: 0, y: 0, blur: 0, opacity: 1 }, { z: -210, y: -92, blur: 2, opacity: 0.75 }, { z: -430, y: -172, blur: 5, opacity: 0.45 }]

export function DepthCorridor({ layers, active, className }: { layers: { id: string; content: (front: boolean) => ReactNode }[]; active: number; className?: string }) {
  const n = layers.length
  const shown = still ? [0] : [2, 1, 0]
  return (
    <div className={`grid *:col-start-1 *:row-start-1 ${className ?? ""}`} style={{ perspective: 1100, perspectiveOrigin: "50% 40%" }}>
      <AnimatePresence initial={false}>
        {shown.map((back) => {
          const l = layers[(active + back) % n], a = away[back]
          return (
            <motion.div key={l.id} style={{ zIndex: 10 - back }} data-front={back === 0} initial={{ opacity: 0, z: -600, y: -170, filter: "blur(10px)" }} animate={{ opacity: a.opacity, z: a.z, y: a.y, filter: `blur(${a.blur}px)` }}
              exit={{ opacity: 0, z: 170, y: 30, filter: "blur(9px)", zIndex: 11 }} transition={still ? { duration: 0 } : { duration: 0.85, ease: [0.22, 1, 0.36, 1] }}>{l.content(back === 0)}</motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}

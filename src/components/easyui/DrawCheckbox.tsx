import { motion } from "framer-motion"
import { still } from "@/platform"

/* EasyUI's Draw Checkbox (MIT, Suraj Maurya), as a round mark for a row that is itself the checkbox: the tick draws itself and the
   circle settles as it fills. */
export function DrawCheckbox({ on, size = 19 }: { on: boolean; size?: number }) {
  const ease = [0.16, 1, 0.3, 1] as const
  return (
    <motion.svg aria-hidden width={size} height={size} viewBox="0 0 20 20" className="shrink-0" initial={false} animate={{ scale: on && !still ? [0.88, 1.03, 1] : 1 }} transition={{ duration: 0.4, ease }}>
      <motion.circle cx={10} cy={10} r={8.6} strokeWidth={1.7} initial={false} animate={{ fill: on ? "#0e93d6" : "rgba(14,147,214,0)", stroke: on ? "#0e93d6" : "rgba(8,120,176,.5)" }} transition={{ duration: 0.3, ease }} />
      <motion.path d="M6.2 10.4l2.6 2.6 5-5.6" fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" initial={false} animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }} transition={still ? { duration: 0 } : { pathLength: { duration: 0.32, ease: [0.65, 0, 0.35, 1] }, opacity: { duration: 0.1 } }} />
    </motion.svg>
  )
}

import type { RefObject } from "react"
import { useScroll, useSpring, useTransform, type MotionValue } from "motion/react"
import { still } from "./platform"

/** One spring for everything the page's scroll moves: heavy, slow to settle, never bouncing. */
const damp = { stiffness: 62, damping: 24, mass: 1.05, restDelta: 0.0004 }
type Offset = NonNullable<Parameters<typeof useScroll>[0]>["offset"]

/** How far through an element the page has scrolled, 0 to 1, following a little behind the hand. */
export function useScene(ref: RefObject<HTMLElement | null>, offset: Offset = ["start start", "end end"]) {
  const { scrollYProgress } = useScroll({ target: ref, offset })
  const soft = useSpring(scrollYProgress, damp)
  return still ? scrollYProgress : soft
}
/** Part of a scene, eased at both ends. */
export function usePart<T extends string | number>(p: MotionValue<number>, at: number[], to: T[]) {
  const smooth = (k: number) => k * k * (3 - 2 * k)
  return useTransform(p, at, still ? to.map(() => to[to.length - 1]) : to, { ease: smooth })
}

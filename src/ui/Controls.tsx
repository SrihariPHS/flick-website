import { useEffect, useRef } from "react"
import { animate, motion, useMotionValue, useTransform } from "motion/react"
import { Tabs, TabsList, TabsTrigger } from "@/components/motion/tabs"
import { clamp, still } from "@/platform"

/** The app's spring for anything that glides to a new place. */
export const glide = still ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.28, bounce: 0.1 }

/** A few choices in a row: beUI's tabs, in the icon's blue. */
export function Segments<T extends string>({ value, of, onChange, label, big, off }: { value: T; of: readonly T[]; onChange: (v: T) => void; label: string; big?: boolean; off?: boolean }) {
  return (
    <Tabs value={value} onValueChange={onChange} variant="segment" className={off ? "pointer-events-none opacity-45" : ""}>
      <TabsList aria-label={label} className={`bg-signal/[0.12] ${big ? "w-full p-1 *:flex-1" : "p-[3px]"}`}>
        {of.map((v) => <TabsTrigger key={v} value={v} disabled={off} className={`!text-ink ${big ? "min-h-11 w-full px-2 text-[14.5px] md:text-[15px]" : "min-h-7 px-3 py-0 text-[13px] max-md:min-h-9"}`}>{v}</TabsTrigger>)}
      </TabsList>
    </Tabs>
  )
}

/** Follows the hand exactly, then settles on the nearest step. */
export function Slider({ value, max, step = 1, onChange, label, text, at }: { value: number; max: number; step?: number; onChange: (v: number) => void; label: string; text?: string; at?: string }) {
  const track = useRef<HTMLDivElement>(null)
  const held = useRef(false)
  const k = useMotionValue(value / max)
  const fill = useTransform(k, (v) => `calc(${v} * (100% - 20px) + 10px)`)
  const left = useTransform(k, (v) => `calc(${v} * (100% - 20px))`)
  useEffect(() => { if (!held.current) { const a = animate(k, value / max, step === 1 && max > 20 ? { duration: 0 } : glide); return () => a.stop() } }, [value, max, step, k])
  const move = (e: React.PointerEvent) => {
    const r = track.current!.getBoundingClientRect()
    const v = clamp((e.clientX - r.left - 10) / (r.width - 20))
    k.stop()
    k.set(v)
    const n = Math.round((v * max) / step) * step
    if (n !== value) onChange(n)
  }
  const drop = () => { if (!held.current) return; held.current = false; animate(k, value / max, glide) }
  return (
    <div ref={track} role="slider" tabIndex={0} aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-valuetext={text} data-at={at}
      className="group relative h-8 w-full cursor-pointer touch-pan-y select-none rounded-full"
      onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); held.current = true; move(e) }}
      onPointerMove={(e) => { if (held.current) move(e) }} onPointerUp={drop} onPointerCancel={drop}
      onKeyDown={(e) => {
        const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]
        const to = by ? value + by * step * (max > 20 ? 5 : 1) : e.key === "Home" ? 0 : e.key === "End" ? max : undefined
        if (to === undefined) return
        e.preventDefault()
        onChange(clamp(to, 0, max))
      }}>
      <i className="absolute inset-x-0 top-[13px] h-1.5 overflow-hidden rounded-full bg-signal/[0.22]"><motion.i className="block h-full rounded-full bg-blue" style={{ width: fill }} /></i>
      {max < 20 && Array.from({ length: max + 1 }, (_, i) => <i key={i} className="absolute top-[25px] h-1 w-px bg-ink/25" style={{ left: `calc(${i / max} * (100% - 20px) + 9.5px)` }} />)}
      <motion.i className="absolute top-1.5 size-5 rounded-full border-[5px] border-blue bg-white transition-transform duration-200 group-active:scale-110" style={{ left }} />
    </div>
  )
}

/** A small pill that fills while something plays. `t` runs 0 to 1. */
export const Filling = ({ t, on, className = "" }: { t: number; on: boolean; className?: string }) => (
  <i aria-hidden className={`block h-[5px] overflow-hidden rounded-full bg-signal/25 transition-[width,opacity] duration-500 ${on ? "w-9 opacity-100" : "w-[5px] opacity-70"} ${className}`}><i className="block h-full origin-left rounded-full bg-blue" style={{ width: "100%", transform: `translateX(${(on ? t : 0) * 100 - 100}%)` }} /></i>
)

import { useEffect, useId, useRef } from "react"
import { animate, motion, useMotionValue, useTransform } from "motion/react"
import { clamp, still } from "@/platform"

/** The app's spring for anything that glides to a new place. */
export const glide = still ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.28, bounce: 0.1 }

/** A few choices in a row. The chosen one is marked by a pane that slides. */
export function Segments<T extends string>({ value, of, onChange, label, big, off }: { value: T; of: readonly T[]; onChange: (v: T) => void; label: string; big?: boolean; off?: boolean }) {
  const name = useId()
  return (
    <div role="radiogroup" aria-label={label} className={`inline-grid max-w-full auto-cols-fr grid-flow-col bg-ink/[0.08] ${big ? "rounded-[14px] p-1" : "rounded-[9px] p-[3px]"} ${off ? "pointer-events-none opacity-45" : ""}`}>
      {of.map((v, i) => (
        <button key={v} type="button" role="radio" aria-checked={v === value} tabIndex={v === value ? 0 : -1} disabled={off} onClick={() => onChange(v)}
          onKeyDown={(e) => {
            const to = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0
            if (!to) return
            e.preventDefault()
            const n = (i + to + of.length) % of.length
            onChange(of[n]);
            (e.currentTarget.parentElement!.children[n] as HTMLElement).focus()
          }}
          className={`relative whitespace-nowrap font-medium ${big ? "min-h-11 px-2 text-[14.5px] md:px-5 md:text-[15px]" : "min-h-7 px-3 text-[13px] max-md:min-h-9"}`}>
          {v === value && <motion.i layoutId={name} transition={glide} className={`absolute inset-0 bg-white ${big ? "rounded-[10px]" : "rounded-[6.5px]"}`} />}
          <span className="relative">{v}</span>
        </button>
      ))}
    </div>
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
      <i className="absolute inset-x-0 top-[13px] h-1.5 overflow-hidden rounded-full bg-ink/[0.13]"><motion.i className="block h-full rounded-full bg-blue" style={{ width: fill }} /></i>
      {max < 20 && Array.from({ length: max + 1 }, (_, i) => <i key={i} className="absolute top-[25px] h-1 w-px bg-ink/25" style={{ left: `calc(${i / max} * (100% - 20px) + 9.5px)` }} />)}
      <motion.i className="absolute top-1.5 size-5 rounded-full border border-ink/15 bg-white transition-transform duration-200 group-active:scale-110" style={{ left }} />
    </div>
  )
}

/** A small pill that fills while something plays. `t` runs 0 to 1. */
export const Filling = ({ t, on, className = "" }: { t: number; on: boolean; className?: string }) => (
  <i aria-hidden className={`block h-[5px] overflow-hidden rounded-full bg-ink/15 transition-[width,opacity] duration-500 ${on ? "w-9 opacity-100" : "w-[5px] opacity-70"} ${className}`}><i className="block h-full origin-left rounded-full bg-blue" style={{ width: "100%", transform: `translateX(${(on ? t : 0) * 100 - 100}%)` }} /></i>
)

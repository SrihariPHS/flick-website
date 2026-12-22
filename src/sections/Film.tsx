import { TextReveal } from "@/components/motion/text-reveal"
import { useEffect, useMemo, useRef, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { Pause, Play, RotateCcw } from "lucide-react"
import { film } from "@/film/scenes"
import { clamp, still, useClock, useWidth } from "@/platform"
import { Reveal } from "@/ui/Reveal"
import { Scene } from "@/ui/Scene"
import { Stage } from "@/ui/Stage"

const starts = film.reduce<number[]>((a, p) => [...a, a.at(-1)! + p.length], [0])
const total = starts.at(-1)!
const time = (s: number) => `0:${String(Math.floor(s)).padStart(2, "0")}`

/** Teaches Flick in under a minute. It is drawn live, so it stays sharp and can be dragged through. */
export function Film() {
  const [playing, setPlaying] = useState(!still)
  const { ref, t, setT } = useClock(playing)
  const [held, setHeld] = useState(false)
  const phone = useWidth() < 760
  const bar = useRef<HTMLDivElement>(null)
  const over = t >= total
  useEffect(() => { if (over && playing) setPlaying(false) }, [over, playing])
  const at = Math.min(total - 0.01, t)
  const n = starts.findIndex((s, i) => at < starts[i + 1])
  const piece = film[n]
  const part = at - starts[n]
  const toggle = () => { if (over) setT(0); setPlaying(over || !playing) }
  const seek = (e: React.PointerEvent) => { const r = bar.current!.getBoundingClientRect(); setT(clamp((e.clientX - r.left) / r.width) * total) }
  const caption = useMemo(() => <motion.p key={n} initial={still ? { opacity: 0 } : { opacity: 0, y: 12, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={still ? { opacity: 0 } : { opacity: 0, y: -10, filter: "blur(8px)", transition: { duration: 0.25 } }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} className="absolute inset-0 grid place-items-center text-center text-[clamp(20px,2.3vw,32px)] font-semibold leading-[1.18] tracking-[-0.025em] [text-wrap:balance]">{piece.line}</motion.p>, [n, piece])
  return (
    <section id="learn" className="fit relative isolate">
      <Scene />
      <div className="wrap">
        <Reveal className="mb-[clamp(16px,3svh,32px)] flex flex-wrap items-end justify-between gap-x-10 gap-y-2"><TextReveal as="h2" whileInView text="Learn it in a minute." className="display text-[clamp(36px,min(4.6vw,7.4svh),64px)]" /><p className="lede !text-ink/80">Seven things, and then you know Flick.</p></Reveal>
        <Reveal y={36}>
          <div ref={ref} role="group" aria-label="How Flick works, a short film" className="screen">
            <div data-wall="0.5 0.42 0.7" className="stage relative isolate flex h-[clamp(440px,calc(100svh-270px),640px)] flex-col items-center overflow-hidden max-md:h-[clamp(500px,calc(100svh-230px),600px)]" style={{ fontFamily: "var(--font-app)" }} onClick={(e) => { if (!(e.target as HTMLElement).closest("[data-bar]")) toggle() }}>
              <div inert className="flex min-h-0 w-full flex-1 flex-col items-center justify-end px-3 pt-5"><div className="grid w-full max-w-[408px] grid-cols-[minmax(0,1fr)] *:col-start-1 *:row-start-1"><AnimatePresence initial={false}><motion.div key={n} className="self-end" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.2 } }} transition={{ duration: 0.4 }}>{piece.pill(part)}</motion.div></AnimatePresence></div></div>
              <div className="relative my-3 h-[clamp(64px,9svh,92px)] w-[min(760px,92%)] shrink-0 md:my-4" aria-live={playing ? "off" : "polite"} style={{ fontFamily: "var(--font-sans)" }}><AnimatePresence initial={false}>{caption}</AnimatePresence></div>
              <div inert aria-hidden className="grid w-full shrink-0 justify-items-center pb-[76px] *:col-start-1 *:row-start-1"><AnimatePresence initial={false}><motion.div key={n} initial={still ? { opacity: 0 } : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.22 } }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} style={{ width: phone ? "min(92%, calc((100svh - 480px) * 1.74))" : "clamp(330px, calc((100svh - 560px) * 1.74), 500px)", minWidth: 270 }}><Stage w={400} h={230}>{piece.art(part)}</Stage></motion.div></AnimatePresence></div>
              <div data-bar className="bar absolute inset-x-3 bottom-3 z-20 flex h-[52px] items-center gap-3 rounded-full pl-2 pr-5 text-[13px] font-medium md:inset-x-5">
                <button type="button" data-guide="0.86 0.8" onClick={toggle} aria-label={over ? "Play again" : playing ? "Pause the film" : "Play the film"} className="tint key !size-9">{over ? <RotateCcw size={16} strokeWidth={2.4} /> : playing ? <Pause size={16} fill="currentColor" strokeWidth={0} /> : <Play size={16} fill="currentColor" strokeWidth={0} className="ml-0.5" />}</button>
                <div ref={bar} role="slider" tabIndex={0} aria-label="Place in the film" aria-valuemin={0} aria-valuemax={Math.round(total)} aria-valuenow={Math.round(at)} aria-valuetext={`${time(at)}, ${piece.name}`} className="flex h-10 flex-1 cursor-pointer touch-none select-none items-center gap-1 rounded-full"
                  onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); setHeld(true); seek(e) }} onPointerMove={(e) => held && seek(e)} onPointerUp={() => setHeld(false)} onPointerCancel={() => setHeld(false)}
                  onKeyDown={(e) => { const by = { ArrowRight: 2, ArrowLeft: -2, PageUp: 6, PageDown: -6 }[e.key]; if (by) { e.preventDefault(); setT(clamp(at + by, 0, total)) } }}>
                  {film.map((p, i) => <i key={p.name} title={p.name} className={`h-1.5 overflow-hidden rounded-full bg-signal/25 transition-[height] duration-300 ${held ? "!h-2.5" : ""}`} style={{ flexGrow: p.length }}><i className="block h-full rounded-full bg-blue" style={{ width: `${clamp((at - starts[i]) / p.length) * 100}%` }} /></i>)}
                </div>
                <span className="w-[92px] truncate max-md:hidden">{piece.name}</span><span className="tabular-nums text-ink/75">{time(at)}</span>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

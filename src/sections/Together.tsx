import { useEffect, useRef, useState } from "react"
import { animate, motion, useMotionValueEvent } from "motion/react"
import { Depth, Layer } from "@/ui/Depth"
import { Lights, Stage } from "@/ui/Stage"
import { Cursor } from "@/ui/Pointer"
import { Ask, Asking, Bars, Beats, CallKeys, Grip, Head } from "@/ui/Pill"
import { clamp, ease, still, useWidth } from "@/platform"
import { useScene } from "@/scroll"
import { ChevronLeft, ChevronRight, Plus, Video } from "lucide-react"
import { Scene } from "@/ui/Scene"

/* The one scene that holds still. One request, from asking to done: scrolling is its clock, forwards and back.
   It stops at the approval for a real answer, and what follows plays by itself. */

const steps = [
  { at: 0, title: "Say it", said: "Put dinner with Maya in my calendar, Thursday at seven.", from: 0.4, to: 3.4 },
  { at: 6.2, title: "Change your mind", said: "Actually, make it Friday.", from: 6.5, to: 8 },
  { at: 10, title: "You decide what’s sent", said: "And ask her if that works.", from: 10.3, to: 12.1 },
]
const ASK = 16.4
const END = 19.4
const message = "Dinner on Friday at seven?"

type Pt = { x: number; y: number }
const travel = (t: number, stops: [number, number, Pt][], start: Pt): Pt => {
  let p = start
  for (const [a, b, to] of stops) if (t >= a) { const k = ease(t, a, b); p = { x: p.x + (to.x - p.x) * k, y: p.y + (to.y - p.y) * k - Math.sin(k * Math.PI) * 16 } }
  return p
}
function Said({ text, from, to, t }: { text: string; from: number; to: number; t: number }) {
  return <>{text.split(" ").map((word, i, all) => <span key={i} className="transition-opacity duration-500" style={{ opacity: t >= from + ((to - from) * i) / all.length ? 1 : 0.28 }}>{i ? " " : ""}{word}</span>)}</>
}

export function Together() {
  const small = useWidth() < 760
  const ref = useRef<HTMLElement>(null)
  const p = useScene(ref)
  const arrive = useScene(ref, ["start end", "start start"])
  const [scrolled, setScrolled] = useState(still ? ASK : 0)
  const [answer, setAnswer] = useState<boolean | null>(null)
  const [after, setAfter] = useState(ASK)
  useMotionValueEvent(p, "change", (v) => {
    if (still) return
    setScrolled(clamp((v - 0.02) / 0.68) * ASK)
    if (v < 0.62) setAnswer(null) // Scrolling back takes the answer back too.
  })
  useEffect(() => {
    if (answer === null) return
    const run = animate(ASK, END, { duration: still ? 0 : END - ASK, ease: "linear", onUpdate: setAfter })
    return () => run.stop()
  }, [answer])
  const t = answer === null ? scrolled : after
  const now = steps.findLastIndex((s) => t >= s.at)

  const [cw, ch, gutter, bar] = [600, 500, 52, 84]
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
  const col = (cw - gutter) / days.length
  const row = (ch - bar) / 6
  const evX = gutter + (3 + ease(t, 8.7, 9.6)) * col
  const evY = bar + row
  const [cx, cy, mx, my, mw, mh] = [0, 78, 452, 350, 300, 304]
  const evAt = (d: number): Pt => ({ x: cx + gutter + (d + 0.5) * col, y: cy + evY + row * 0.75 })
  const at = travel(t, [[3.7, 4.7, evAt(3)], [8.7, 9.6, evAt(4)], [12.4, 13.3, { x: mx + 110, y: my + mh - 30 }], ...(answer ? ([[ASK + 0.1, ASK + 0.9, { x: mx + mw - 30, y: my + mh - 30 }]] as [number, number, Pt][]) : [])], { x: 330, y: 560 })
  const clicks = [4.75, 13.35, ...(answer ? [ASK + 0.95] : [])]
  const k = Math.max(0, ...clicks.map((c) => (t >= c && t < c + 0.6 ? (t - c) / 0.6 : 0)))
  const holding = t > 8.4 && t < 9.7
  const title = "Dinner with Maya".slice(0, clamp(Math.floor((t - 4.9) / 0.06), 0, 16))
  const typed = message.slice(0, clamp(Math.floor((t - 13.6) / 0.075), 0, message.length))
  const sent = answer === true && t > ASK + 1.05
  const talking = steps.some((s) => t >= s.from && t <= s.to + 0.15)
  const asking = t >= ASK && answer === null
  const working = !talking && !asking && ((t > 3.6 && t < 6) || (t > 8.2 && t < 9.9) || (t > 12.2 && t < 15.9) || (answer === true && t < ASK + 1.4))

  return (
    <section ref={ref} id="together" className="relative h-[360svh] motion-reduce:h-auto">
      <div className="sticky top-0 isolate flex min-h-svh items-center overflow-clip pb-16 pt-[92px] md:pb-10 motion-reduce:relative">
        <Scene />
        <div className="wrap grid items-center gap-7 min-[1000px]:grid-cols-[0.62fr_1fr] min-[1000px]:gap-16">
          <div className="min-[1000px]:order-none">
            <h2 className="display text-[clamp(42px,5.4vw,78px)]">Just say it.</h2>
            <div className="mt-10 flex flex-col gap-3 max-[999px]:mt-5">
              {steps.map((s, i) => (
                <div key={s.title} className={`relative p-5 ${i === now ? "" : "max-[999px]:hidden"}`}>
                  {/* One piece of glass, which goes to whichever line is being said. */}
                  {i === now && <motion.i layoutId="said" data-glass="" data-white="1" aria-hidden className="glass absolute inset-0 -z-[1]" style={{ borderRadius: 14 }} transition={{ type: "spring", stiffness: 60, damping: 17, mass: 1 }} />}
                  <h3 className="text-[15px] font-semibold text-soft">{s.title}</h3>
                  <p className={`mt-1 text-[clamp(19px,1.6vw,23px)] font-medium leading-snug tracking-[-0.02em] transition-colors duration-1000 ${i === now ? "" : "text-soft"}`}>“{i === now ? <Said text={s.said} from={s.from} to={s.to} t={t} /> : s.said}”</p>
                </div>
              ))}
            </div>
          </div>
          <div data-own-pill data-wall="0.56 0.6 0.72" className="stage relative mx-auto w-full rounded-[20px] p-[5.5%]" style={{ maxWidth: "calc((100svh - 190px) * 1.12)" }}>
            <i aria-hidden className="edges absolute inset-0 rounded-[inherit]" style={{ opacity: working ? 1 : 0 }} />
            <Depth spread={arrive}>
              <Stage w={752} h={660}>
                <Layer z={0} glass className="window glass absolute" style={{ left: cx, top: cy, width: cw, height: ch }}>
                  <div className="flex h-[50px] items-center gap-3 px-4"><Lights /><img src="/icons/calendar.png" alt="" className="ml-1 size-6" /><b className="text-[16px] tracking-[-0.02em]">December</b><span className="text-[16px] text-soft">2026</span><span aria-hidden className="ml-auto flex items-center gap-1.5 text-soft"><Plus size={17} /><span className="well flex h-7 items-center gap-2 rounded-full px-2 text-[12px] font-semibold text-ink"><ChevronLeft size={14} />Today<ChevronRight size={14} /></span></span></div>
                  {days.map((d, i) => <div key={d} className="absolute border-l border-ink/[0.07] pl-2 pt-1.5 text-[13px] font-medium text-soft" style={{ left: gutter + i * col, width: col, top: bar - 34, bottom: 0 }}>{d} <span className={i === 1 ? "ml-0.5 inline-grid size-[21px] place-items-center rounded-full bg-[#e5342b] font-semibold text-white" : "text-ink"}>{21 + i}</span></div>)}
                  {[6, 7, 8, 9, 10, 11].map((h, i) => <div key={h} className="absolute left-0 right-0 border-t border-ink/[0.07] pl-2 pt-0.5 text-[11px] tabular-nums text-soft" style={{ top: bar + i * row }}>{h} pm</div>)}
                  {([[0, 0.2, 1.4, "Swimming"], [2, 2.4, 1.2, "Book club"], [5, 0.3, 1.9, "Dad’s birthday"]] as [number, number, number, string][]).map(([d, y, h, n]) => (
                    <div key={n} className="absolute overflow-hidden rounded-[8px] well px-2 py-1 text-[12px] font-semibold leading-tight text-soft" style={{ left: gutter + d * col + 3, top: bar + y * row, width: col - 6, height: h * row, borderLeft: `3px solid ${["#2fa84f", "", "#a259d9", "", "", "#ee8a1d"][d]}` }}>{n}<span className="block font-medium opacity-80">{["6:10", "", "8:25", "", "", "6:20"][d]}</span></div>
                  ))}
                  {t > 4.8 && (
                    <div className="tint absolute rounded-[10px] px-2 py-1 text-[12px] font-semibold leading-tight" style={{ left: evX + 3, top: evY, width: col - 6, height: row * 1.5, opacity: ease(t, 4.8, 5.1), transform: `scale(${(0.92 + 0.08 * ease(t, 4.8, 5.2)) * (1 + 0.05 * ease(t, 8.3, 8.7) * (1 - ease(t, 9.6, 9.9)))})`, outline: holding ? "3px solid rgb(255 255 255 / .85)" : "0 solid transparent", transition: "outline .5s" }}>{title}{title.length === 16 && <span className="block font-medium opacity-85">7:00 – 8:30</span>}</div>
                  )}
                </Layer>
                <Layer z={95} className="window over absolute flex flex-col" style={{ left: mx, top: my, width: mw, height: mh }}>
                  <div className="flex h-[50px] shrink-0 items-center gap-3 border-b border-ink/[0.07] px-4"><Lights /><span aria-hidden className="ml-1 grid size-8 place-items-center rounded-full bg-gradient-to-b from-[#a9b4c6] to-[#7c889c] text-[13px] font-semibold text-white">M</span><span className="leading-tight"><b className="block text-[14px]">Maya</b><span className="text-[11.5px] text-soft">Messages</span></span><Video aria-hidden size={17} className="ml-auto text-blue" /></div>
                  <div className="flex flex-1 flex-col justify-end gap-1.5 px-3.5 pb-3 text-[14px]">
                    <span className="mb-1 self-center text-[11px] font-medium text-soft">Today 5:42 pm</span>
                    <span className="max-w-[86%] self-start rounded-[18px] bg-white/75 px-3.5 py-2">We should have dinner this week</span>
                    {sent && <><span className="rise max-w-[86%] self-end rounded-[18px] tint px-3.5 py-2" style={{ animationDuration: "0.7s" }}>{message}</span><span className="rise self-end pr-1 text-[11px] font-medium text-soft" style={{ animationDelay: "0.5s" }}>Delivered</span></>}
                  </div>
                  <div className="flex h-[60px] shrink-0 items-center gap-2 px-3.5">
                    <div className={`flex h-9 min-w-0 flex-1 items-center rounded-full well px-3.5 text-[14px] ${t > 12.7 && t < 13.7 ? "aim" : ""}`}>{typed && !sent ? <span className="truncate">{typed}</span> : <span className="text-soft">Message</span>}</div>
                    <span className={`grid size-8 shrink-0 place-items-center rounded-full tint text-[17px] font-bold transition-opacity duration-500 ${answer && t > ASK + 0.3 && t < ASK + 1.1 ? "aim" : ""}`} style={{ opacity: typed && !sent ? 1 : 0.3 }}>↑</span>
                  </div>
                </Layer>
                <Layer z={150} className="pill absolute" style={{ left: 172, top: 0, width: 408 }}>
                  <Grip />
                  <Head mark={asking ? <Asking /> : working ? <Beats /> : <Bars on={talking} />} title={asking ? "Needs approval" : working ? "Working…" : "Listening"}><CallKeys working={working} time={`0:${String(Math.floor(t) + 4).padStart(2, "0")}`} /></Head>
                  {asking && !small && <Ask onAnswer={(ok) => { setAfter(ASK); setAnswer(ok) }}>Send in Messages?</Ask>}
                  {answer !== null && t > ASK + (answer ? 1.5 : 0.2) && <p className="rise px-4 pb-3.5 pt-0.5 text-[17px] leading-[1.35]" style={{ animationDuration: "0.7s" }}>{answer ? "Sent. Dinner is on Friday at seven." : "Not sent. It’s still there as a draft."}</p>}
                </Layer>
                {t > 3.6 && answer !== false && <Layer z={t < 12.4 ? 12 : 100} className="absolute" style={{ left: at.x, top: at.y, opacity: ease(t, 3.6, 4.2) }}><Cursor press={k > 0 && k < 0.4 ? 1 : holding ? 0.6 : 0} /></Layer>}
              </Stage>
            </Depth>
            {/* On a phone the picture is too small to press, so the question comes out of it at full size. */}
            {small && asking && <div className="pill rise absolute inset-x-0 top-[calc(100%+14px)] mx-auto max-w-full pt-3" style={{ animationDuration: "0.7s" }}><Ask onAnswer={(ok) => { setAfter(ASK); setAnswer(ok) }}>Send in Messages?</Ask></div>}
          </div>
        </div>
      </div>
    </section>
  )
}

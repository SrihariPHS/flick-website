import { useEffect, useRef, useState } from "react"
import { animate, motion, useMotionValueEvent } from "motion/react"
import { Depth, Layer } from "@/ui/Depth"
import { Lights, Stage } from "@/ui/Stage"
import { Pointer, Rays } from "@/ui/Pointer"
import { Ask, Asking, Bars, Beats, CallKeys, Grip, Head } from "@/ui/Pill"
import { clamp, ease, still, useWidth } from "@/platform"
import { usePart, useScene } from "@/scroll"

/* A call that plays as you scroll, forwards and back. It waits at the approval for a real answer, and the answer plays by itself. */

const said: { from: number; to: number; text: string }[] = [
  { from: 0.7, to: 3.6, text: "Put dinner with Maya in my calendar, Thursday at seven." },
  { from: 6.6, to: 8.0, text: "Actually, make it Friday." },
  { from: 10.4, to: 12.2, text: "And ask her if that works." },
]
const ASK = 16.4
const END = 19
const message = "Dinner on Friday at seven?"

type Pt = { x: number; y: number }
const travel = (t: number, stops: [number, number, Pt][], start: Pt): Pt => {
  let p = start
  for (const [a, b, to] of stops) if (t >= a) { const k = ease(t, a, b); p = { x: p.x + (to.x - p.x) * k, y: p.y + (to.y - p.y) * k - Math.sin(k * Math.PI) * 18 } }
  return p
}

export function Call() {
  const wide = useWidth() >= 760
  const ref = useRef<HTMLElement>(null)
  const p = useScene(ref)
  const [scrolled, setScrolled] = useState(still ? ASK : 0)
  const [answer, setAnswer] = useState<boolean | null>(null)
  const [after, setAfter] = useState(ASK)
  useMotionValueEvent(p, "change", (v) => {
    if (still) return
    setScrolled(clamp((v - 0.2) / 0.68) * ASK)
    // Scrolling back into the call takes the answer back too.
    if (v < 0.84) setAnswer(null)
  })
  useEffect(() => {
    if (answer === null) return
    const run = animate(ASK, END, { duration: still ? 0 : END - ASK, ease: "linear", onUpdate: setAfter })
    return () => run.stop()
  }, [answer])
  const t = answer === null ? scrolled : after

  const words = { opacity: usePart(p, [0.03, 0.13], [1, 0]), y: usePart(p, [0, 0.13], [0, -90]), scale: usePart(p, [0, 0.13], [1, 0.94]) }
  const film = { opacity: usePart(p, [0.07, 0.15], [0, 1]), y: usePart(p, [0.07, 0.21], ["46vh", "0vh"]), scale: usePart(p, [0.07, 0.21], [0.82, 1]), rotateX: usePart(p, [0.07, 0.24], [38, 0]) }
  const spread = usePart(p, [0.14, 0.32], [0, 1])

  const g = wide
    ? { w: 1180, h: 660, cal: [40, 92, 726, 528], msg: [792, 150, 348, 440], days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], gutter: 58, bar: 88 }
    : { w: 400, h: 650, cal: [12, 78, 376, 306], msg: [12, 398, 376, 236], days: ["Wed", "Thu", "Fri", "Sat"], gutter: 42, bar: 78 }
  const [cx, cy, cw, ch] = g.cal
  const [mx, my, mw, mh] = g.msg
  const col = (cw - g.gutter) / g.days.length
  const row = (ch - g.bar) / 6
  const thu = g.days.indexOf("Thu")
  const shift = ease(t, 8.9, 9.7)
  const evX = g.gutter + (thu + shift) * col
  const evY = g.bar + row * 2
  const evAt = (d: number): Pt => ({ x: cx + g.gutter + (d + 0.5) * col, y: cy + evY + row * 0.62 })
  const field: Pt = { x: mx + mw * 0.4, y: my + mh - 30 }
  const send: Pt = { x: mx + mw - 30, y: my + mh - 30 }
  const at = travel(t, [[3.9, 4.8, evAt(thu)], [8.2, 8.8, evAt(thu)], [8.9, 9.7, evAt(thu + 1)], [12.6, 13.4, field], ...(answer ? ([[ASK + 0.1, ASK + 0.8, send]] as [number, number, Pt][]) : [])], { x: g.w * 0.5, y: g.h * 0.72 })
  const clicks = [4.85, 13.45, ...(answer ? [ASK + 0.85] : [])]
  const k = Math.max(0, ...clicks.map((c) => (t >= c && t < c + 0.5 ? (t - c) / 0.5 : 0)))
  const holding = t > 8.8 && t < 9.75
  const title = "Dinner with Maya".slice(0, clamp(Math.floor((t - 5) / 0.055), 0, 16))
  const typed = message.slice(0, clamp(Math.floor((t - 13.7) / 0.07), 0, message.length))
  const sent = answer === true && t > ASK + 0.9
  const talking = said.some((s) => t >= s.from && t <= s.to + 0.15)
  const line = [...said].reverse().find((s) => t >= s.from)
  const asking = t >= ASK && answer === null
  const working = !talking && !asking && t > 3.7 && t < 15.8 && !(t > 5.95 && t < 6.6) && !(t > 9.8 && t < 10.4)
  const time = `0:${String(Math.floor(t) + 4).padStart(2, "0")}`

  return (
    <section ref={ref} id="call" className="relative h-[560svh] motion-reduce:h-auto">
      <div className="sticky top-0 flex h-svh items-center overflow-hidden motion-reduce:static motion-reduce:h-auto motion-reduce:flex-col motion-reduce:gap-12 motion-reduce:py-24">
        <motion.div style={words} className="wrap absolute inset-x-0 motion-reduce:static">
          <h2 className="display max-w-[11ch] text-[clamp(46px,8.4vw,128px)]">Change your mind halfway through.</h2>
          <p className="lede mt-8 max-w-[32em]">Start a call and talk as you would to a person. Flick does each thing as you go. When you say “actually”, it goes back and fixes it.</p>
        </motion.div>
        <div className="wrap">
          <motion.div data-own-pill style={{ opacity: film.opacity, y: film.y, scale: film.scale, maxWidth: wide ? "calc((100svh - 176px) * 1.788)" : "calc((100svh - 190px) * 0.615)" }} className="mx-auto w-full origin-top">
          <Depth spread={spread} turn={wide ? 5 : 0}><motion.div className="deep3d" style={{ rotateX: film.rotateX }}><Stage w={g.w} h={g.h}>
            <div className="lit slab absolute inset-0 rounded-[26px] md:rounded-[30px]" />
            {/* Calendar */}
            <Layer z={34} className="window absolute" style={{ left: cx, top: cy, width: cw, height: ch }}>
              <div className="flex items-center gap-3 px-4" style={{ height: g.bar - 34 }}>
                <Lights /><img src="/icons/calendar.png" alt="" className="ml-1 size-6" /><b className="text-[15px]">This week</b>
              </div>
              {g.days.map((d, i) => (
                <div key={d} className="absolute border-l border-black/[0.07] pl-2 pt-1.5 text-[13px] font-medium text-black/65" style={{ left: g.gutter + i * col, width: col, top: g.bar - 34, bottom: 0 }}>{d}</div>
              ))}
              {[5, 6, 7, 8, 9, 10].map((h, i) => (
                <div key={h} className="absolute left-0 right-0 border-t border-black/[0.07] pl-2 pt-0.5 text-[11px] tabular-nums text-black/60" style={{ top: g.bar + i * row }}>{h} pm</div>
              ))}
              {(wide ? [[0, 0.2, 1.4, "Swimming", "#d8f5e3", "#0c5b32"], [2, 2.4, 1.2, "Book club", "#fdeccd", "#744a05"], [5, 0.6, 2.2, "Dad’s birthday", "#fbdfe6", "#8a1c3c"]] : [[0, 2.4, 1.2, "Book club", "#fdeccd", "#744a05"]]).map(([d, y, h, n, bg, fg]) => (
                <div key={n as string} className="absolute overflow-hidden rounded-md px-2 py-1 text-[12px] font-semibold" style={{ left: g.gutter + (d as number) * col + 3, top: g.bar + (y as number) * row, width: col - 6, height: (h as number) * row, background: bg as string, color: fg as string }}>{n}</div>
              ))}
              {t > 4.9 && (
                <div className="absolute overflow-hidden rounded-md px-2 py-1 text-[12px] font-semibold leading-tight text-white" style={{ left: evX + 3, top: evY, width: col - 6, height: row * 1.5, background: "#0b63d6", transform: `scale(${(0.9 + 0.1 * ease(t, 4.9, 5.1)) * (holding ? 1.04 : 1)})`, boxShadow: holding ? "0 12px 22px -6px rgb(3 19 47/.5)" : undefined }}>
                  {title}
                </div>
              )}
            </Layer>
            {/* Messages */}
            <Layer z={84} className="window absolute flex flex-col" style={{ left: mx, top: my, width: mw, height: mh }}>
              <div className="flex h-[52px] shrink-0 items-center gap-3 border-b border-black/[0.07] px-4"><Lights /><img src="/icons/messages.png" alt="" className="ml-1 size-6" /><b className="text-[15px]">Maya</b></div>
              <div className="flex flex-1 flex-col justify-end gap-1.5 px-3.5 pb-3 text-[14px]">
                <span className="max-w-[80%] self-start rounded-[18px] bg-[#e9e9eb] px-3.5 py-2">We should have dinner this week</span>
                {sent && <span className="rise max-w-[80%] self-end rounded-[18px] bg-[#0a6fe0] px-3.5 py-2 text-white" style={{ animationDuration: "0.35s" }}>{message}</span>}
              </div>
              <div className="flex h-[60px] shrink-0 items-center gap-2 px-3.5">
                <div className={`flex h-9 min-w-0 flex-1 items-center rounded-full border px-3.5 text-[14px] ${t > 13.45 && !sent ? "border-[#0a6fe0]/60" : "border-black/15"}`}>
                  {typed && !sent ? <span className="truncate">{typed}</span> : <span className="text-black/55">Message</span>}
                </div>
                <span className="grid size-8 place-items-center rounded-full bg-[#0a6fe0] text-[17px] font-bold text-white" style={{ opacity: typed ? 1 : 0.35 }}>↑</span>
              </div>
            </Layer>
            {/* Flick */}
            <Layer z={118} className="pill absolute top-3" style={{ left: (g.w - (wide ? 408 : 376)) / 2, width: wide ? 408 : 376 }}>
              <Grip />
              <Head mark={asking ? <Asking /> : working ? <Beats /> : <Bars on={talking} />} title={asking ? "Needs approval" : working ? "Working…" : "Listening"}><CallKeys time={time} /></Head>
              {asking && <Ask onAnswer={(ok) => { setAfter(ASK); setAnswer(ok) }}>Send in Messages?</Ask>}
              {answer !== null && t > ASK + (answer ? 1.3 : 0.2) && <p className="rise px-4 pb-3.5 text-[15px]">{answer ? "Sent. Dinner is on Friday at seven." : "Not sent. It’s still there as a draft."}</p>}
            </Layer>
            {t > 3.8 && !(answer === false) && (
              <Layer z={t < 12.6 ? 40 : 90} className="absolute" style={{ left: at.x, top: at.y, opacity: ease(t, 3.8, 4.1) }}><Rays k={k} size={26} /><Pointer size={25} press={k > 0 && k < 0.4 ? 1 : holding ? 0.7 : 0} /></Layer>
            )}
          </Stage></motion.div></Depth>
            <p className="display mt-8 min-h-[2.2em] text-center text-[clamp(22px,2.7vw,38px)] !leading-[1.12]">
              {line?.text.split(" ").map((word, i, all) => {
                const when = line.from + ((line.to - line.from) * i) / all.length
                return <span key={line.from + word + i} className="transition-[opacity,filter] duration-300" style={t >= when ? undefined : { opacity: 0, filter: "blur(6px)" }}>{word} </span>
              })}
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { Pause, Play } from "lucide-react"
import type { Piece } from "@/film/scenes"
import { still, useClock, useWidth } from "@/platform"
import { Filling, glide } from "@/ui/Controls"
import { Reveal } from "@/ui/Reveal"
import { Scene } from "@/ui/Scene"
import { Stage } from "@/ui/Stage"

/** The pill and what it does, one above the other, at one size. */
const Picture = ({ piece, t }: { piece: Piece; t: number }) => <Stage w={424} h={404}><div className="flex h-full flex-col justify-center gap-4 px-2"><div>{piece.pill(t)}</div><div className="relative mx-1 h-[230px] shrink-0">{piece.art(t)}</div></div></Stage>

/** Several things it can do. They play by themselves; on a phone each one plays as you reach it. */
export function Options({ id, title, intro, of, wall, flip }: { id: string; title: string; intro: string; of: Piece[]; wall: string; flip?: boolean }) {
  const phone = useWidth() < 900
  return (
    <section id={id} className={`relative isolate ${phone ? "py-16" : "fit"}`}>
      <Scene />
      <div className="wrap">
        {phone ? <Stacked {...{ title, intro, of, wall }} /> : <Playing {...{ id, title, intro, of, wall, flip }} />}
      </div>
    </section>
  )
}

function Playing({ id, title, intro, of, wall, flip }: { id: string; title: string; intro: string; of: Piece[]; wall: string; flip?: boolean }) {
  const [on, setOn] = useState(0)
  const [run, setRun] = useState(!still)
  const { ref, t, setT } = useClock(run, still ? 9 : 0)
  useEffect(() => { if (run && t >= of[on].length) { setOn((on + 1) % of.length); setT(0) } }, [t, run, on, of, setT])
  const pick = (i: number) => { setOn(i); setT(still ? 9 : 0) }
  return (
    <div ref={ref} className={`grid items-center gap-14 ${flip ? "grid-cols-[1.08fr_1fr]" : "grid-cols-[1fr_1.08fr]"}`}>
      <Reveal className={flip ? "order-2" : ""}>
        <h2 className="display text-[clamp(36px,min(4.4vw,7svh),62px)]">{title}</h2>
        <p className="lede mt-3 max-w-[28em] !text-ink/80">{intro}</p>
        <div role="tablist" aria-label={title} aria-orientation="vertical" className="mt-[clamp(14px,3svh,28px)] flex flex-col">
          {of.map((p, i) => (
            <button key={p.name} type="button" role="tab" id={`${id}-${i}`} aria-selected={i === on} aria-controls={`${id}-panel`} tabIndex={i === on ? 0 : -1} onClick={() => pick(i)} data-guide={i === on ? "0.93 0.62" : undefined}
              onKeyDown={(e) => { const by = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0; if (!by) return; e.preventDefault(); const n = (i + by + of.length) % of.length; pick(n); document.getElementById(`${id}-${n}`)?.focus({ preventScroll: true }) }}
              className="group relative flex min-h-[clamp(50px,7.4svh,66px)] flex-col justify-center rounded-[16px] px-5 text-left">
              {i === on && <motion.i layoutId={`${id}-on`} transition={still ? { duration: 0 } : { type: "spring", visualDuration: 0.5, bounce: 0.06 }} className="chosen absolute inset-0 rounded-[16px]" />}
              <span className="relative flex items-center gap-3 text-[17px] font-semibold tracking-[-0.015em]">{p.name}<Filling on={i === on && run} t={t / p.length} className={i === on && run ? "" : "!w-0"} /></span>
              <span className="relative text-[14.5px] leading-snug text-ink/75">{p.line}</span>
            </button>
          ))}
        </div>
      </Reveal>
      <Reveal delay={0.1} y={36} className="relative">
        <div className="pane"><div id={`${id}-panel`} role="tabpanel" aria-label={`${of[on].name}. ${of[on].line}`} data-wall={wall} className="stage relative isolate grid h-[clamp(430px,calc(100svh-170px),620px)] place-items-center overflow-hidden" style={{ fontFamily: "var(--font-app)" }}>
          <p className="absolute left-0 right-0 top-6 text-center text-[17px] font-semibold tracking-[-0.015em]"><AnimatePresence mode="popLayout" initial={false}><motion.span key={on} initial={{ opacity: 0, filter: "blur(6px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} exit={{ opacity: 0, filter: "blur(6px)", transition: { duration: 0.15 } }} transition={{ duration: 0.4 }} className="inline-block">“{of[on].say}”</motion.span></AnimatePresence></p>
          <div inert aria-hidden className="grid place-items-center *:col-start-1 *:row-start-1" style={{ width: "min(88%, calc((min(100svh - 170px, 620px) - 120px) * 1.05))" }}>
            <AnimatePresence initial={false}><motion.div key={on} className="w-full" initial={still ? { opacity: 0 } : { opacity: 0, y: 26, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, transition: { duration: 0.22 } }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}><Picture piece={of[on]} t={t} /></motion.div></AnimatePresence>
          </div>
          {!still && <button type="button" onClick={() => setRun(!run)} aria-label={run ? "Stop them playing by themselves" : "Play them by themselves"} className="bar key absolute bottom-4 right-4 !size-9">{run ? <Pause size={15} fill="currentColor" strokeWidth={0} /> : <Play size={15} fill="currentColor" strokeWidth={0} className="ml-0.5" />}</button>}
        </div></div>
      </Reveal>
    </div>
  )
}

function Stacked({ title, intro, of, wall }: { title: string; intro: string; of: Piece[]; wall: string }) {
  return (
    <>
      <Reveal><h2 className="display text-[clamp(38px,10.5vw,60px)]">{title}</h2><p className="lede mt-3 !text-ink/80">{intro}</p></Reveal>
      <div className="mt-9 grid gap-10 min-[640px]:grid-cols-2">{of.map((p) => <Card key={p.name} piece={p} wall={wall} />)}</div>
    </>
  )
}
function Card({ piece, wall }: { piece: Piece; wall: string }) {
  const { ref, t, setT, seen } = useClock(!still, still ? 9 : 0, 0.55)
  useEffect(() => { if (!seen && !still) setT(0) }, [seen, setT])
  // It rests on its last picture for a moment, then plays again.
  useEffect(() => { if (!still && t > piece.length + 1.6) setT(0) }, [t, piece, setT])
  return (
    <Reveal y={30}>
      <div ref={ref}>
        <div className="pane"><div data-wall={wall} className="stage relative overflow-hidden px-2.5 pb-5 pt-3" style={{ fontFamily: "var(--font-app)" }}><div inert aria-hidden><Picture piece={piece} t={Math.min(t, still ? 9 : piece.length)} /></div></div></div>
        <h3 className="mt-4 flex items-center gap-3 px-1 text-[21px] font-semibold tracking-[-0.02em]"><span data-guide="1.06 0.15">{piece.name}</span><Filling on={seen && !still} t={Math.min(1, t / piece.length)} className="ml-auto" /></h3>
        <p className="mt-1 px-1 text-[16px] leading-snug text-ink/80">{piece.line}</p>
      </div>
    </Reveal>
  )
}

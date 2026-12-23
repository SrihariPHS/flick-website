import { useEffect, useMemo, useRef, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { TextReveal } from "@/components/motion/text-reveal"
import { steps, type Piece } from "@/film/scenes"
import { glideTo } from "@/page"
import { clamp, still, useWidth } from "@/platform"
import { Reveal } from "@/ui/Reveal"
import { Hills } from "@/ui/Hills"
import { Stage } from "@/ui/Stage"

const count = steps.length
/** How much of a step is spent moving. The rest holds its last picture, so there is time to read it. */
const MOVING = 0.78
/** The first step starts before the panel has settled, in screens. */
const EARLY = 0.3
const soft = [0.16, 1, 0.3, 1] as const

/** A blur costs a phone more than it is worth while it scrolls, so there things only rise and fade. */
const touch = matchMedia("(pointer: coarse)").matches
const mist = (px: number) => (touch ? "none" : `blur(${px}px)`)
const land = (from: number, delay: number) => ({
  initial: { opacity: 0, y: from, scale: 0.9, filter: mist(12) }, animate: { opacity: 1, y: 0, scale: 1, filter: mist(0), transitionEnd: { filter: "none" } },
  exit: { opacity: 0, y: -from * 0.7, scale: 0.95, filter: mist(10), transition: { duration: 0.32, ease: "easeIn" as const } }, transition: { duration: 0.95, delay, ease: soft },
})
/** `lag` slides what it works on a little further than the pill, so the two sit at different depths. */
const Picture = ({ piece, t, lag = 0, moves }: { piece: Piece; t: number; lag?: number; moves?: boolean }) => (
  <Stage w={424} h={404}><div className="flex h-full flex-col justify-center gap-4 px-2">
    <div style={{ transform: `translateY(${lag * 8}px)` }}><motion.div className="relative z-10" {...(moves ? land(40, 0.05) : {})}>{piece.pill(t)}</motion.div></div>
    <div className="mx-1 h-[230px] shrink-0" style={{ transform: `translateY(${lag * 22}px)` }}><motion.div className="relative h-full" {...(moves ? land(110, 0.14) : {})}>{piece.art(t)}</motion.div></div>
  </div></Stage>
)


/** Follows the scroll through the steps, 0 to `count`, a little behind so that a wheel's clicks come out smooth. */
function useThrough() {
  const ref = useRef<HTMLElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(0)
  useEffect(() => {
    const el = ref.current!
    let raf = 0, now = -1, last = 0, seen = false, drawn = 0
    // Measured when the size changes, not while scrolling: reading a layout mid-scroll is what makes pages stutter.
    let top = 0, far = 1, tall = 1
    const measure = () => { top = el.getBoundingClientRect().top + scrollY; tall = (el.firstElementChild as HTMLElement).offsetHeight; far = el.offsetHeight - tall }
    const want = () => clamp((scrollY - top + tall * EARLY) / (far + tall * EARLY)) * count
    const step = (time: number) => {
      const to = want(), gone = clamp(time - last, 0, 50) // a frame can be stamped before the moment that asked for it
      last = time
      now = now < 0 || Math.abs(to - now) < 0.002 ? to : now + (to - now) * (1 - Math.exp(-gone / 90))
      if (!touch || time - drawn > 30 || now === to) { setAt(now); drawn = time }
      // It opens out to fill the screen as it arrives.
      const near = clamp((scrollY + tall - top) / tall)
      panel.current!.style.transform = near < 1 ? `scale(${0.86 + 0.14 * near * (2 - near)})` : ""
      raf = (now === to && !moved(scrollY)) || !seen ? 0 : requestAnimationFrame(step)
    }
    let was = -1
    const moved = (y: number) => { const m = y !== was; was = y; return m }
    const go = () => { if (seen && !raf) { last = performance.now(); raf = requestAnimationFrame(step) } }
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; measure(); go() })
    const ro = new ResizeObserver(() => { measure(); go() })
    io.observe(el)
    ro.observe(document.body)
    addEventListener("scroll", go, { passive: true })
    return () => { io.disconnect(); ro.disconnect(); removeEventListener("scroll", go); cancelAnimationFrame(raf) }
  }, [])
  const to = (i: number) => { const el = ref.current!, tall = (el.firstElementChild as HTMLElement).offsetHeight, far = el.offsetHeight - tall; glideTo(el.getBoundingClientRect().top + scrollY - tall * EARLY + ((i + MOVING) / count) * (far + tall * EARLY)) }
  return { ref, panel, at, to }
}

/** One panel that stays put while you scroll and shows a job being done, from asking to approving. */
export function Steps() {
  useWidth()
  // With reduced motion, or on a phone held sideways, every step is simply there.
  return still || innerHeight < 540 ? <Flat /> : <Through />
}

const hills = <Hills rise={2.4} className="-z-10" />

function Through() {
  const { ref, panel, at, to } = useThrough()
  const n = Math.min(count - 1, Math.floor(at))
  const piece = steps[n]
  const t = clamp((at - n) / MOVING) * piece.length
  // The words change once a step, not with every frame of scrolling.
  const caption = useMemo(() => (
    <div className="grid items-center *:col-start-1 *:row-start-1">
      {/* Every caption is laid out, so the tallest sets the height and nothing below it moves. */}
      {steps.map((s) => <div key={s.name} aria-hidden className="invisible"><Words piece={s} /></div>)}
      <AnimatePresence initial={false}>
        <motion.div key={n} exit={{ opacity: 0, y: -36, filter: mist(12), transition: { duration: 0.32, ease: "easeIn" } }}><Words piece={steps[n]} real /></motion.div>
      </AnimatePresence>
    </div>
  ), [n])
  return (
    <section ref={ref} id="learn" aria-label="How Flick works" className="relative" style={{ height: `calc(100svh + ${count * 72}svh)` }}>
      <div className="sticky top-0 h-svh p-2 md:p-2.5">
        <div ref={panel} className="stage relative isolate h-full overflow-hidden [will-change:transform]">
          {hills}
          <div className="wrap grid h-full max-w-[1240px] grid-cols-[minmax(0,1fr)] content-center items-center gap-x-14 gap-y-[clamp(14px,3svh,32px)] min-[900px]:grid-cols-[1fr_1.3fr] max-[899px]:!w-[min(560px,100%-32px)]">
            <div className="max-[899px]:text-center">
              {caption}
              <div className="mt-[clamp(8px,2.6svh,30px)] flex gap-1 max-[899px]:justify-center min-[900px]:-ml-1">
                {steps.map((s, i) => (
                  <button key={s.name} type="button" aria-label={`Step ${i + 1}: ${s.name.replaceAll("*", "")}`} aria-current={i === n ? "step" : undefined} onClick={() => to(i)} className="group grid h-9 place-items-center px-1">
                    <i className={`block h-1.5 overflow-hidden rounded-full bg-signal/25 transition-[width,background] duration-700 group-hover:bg-signal/40 ${i === n ? "w-14" : "w-6"}`}><i className="block h-full rounded-full bg-signal" style={{ transform: `translateX(${clamp((at - i) / MOVING) * 100 - 100}%)` }} /></i>
                  </button>
                ))}
              </div>
            </div>
            <div inert aria-hidden data-front="true" className="mx-auto grid w-[min(100%,calc((100svh-150px)*1.02),680px)] *:col-start-1 *:row-start-1 max-[899px]:w-[min(100%,calc((100svh-290px)*1.05))]" style={{ fontFamily: "var(--font-app)" }}>
              <AnimatePresence initial={false}>
                <motion.div key={n} exit={{ opacity: 0.99, transition: { duration: 0.34 } }}><Picture piece={piece} t={t} lag={0.5 - (at - n)} moves /></motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

const Words = ({ piece, real }: { piece: Piece; real?: boolean }) => {
  return (
    <>
      <TextReveal as={real ? "h2" : "p"} text={piece.name} stagger={0.075} blur={touch ? 0 : 16} yOffset="70%" className="display text-[clamp(36px,min(4.8vw,8.4svh),70px)] max-[899px]:text-[clamp(32px,min(9.4vw,5.6svh),56px)]" />
      <motion.p initial={{ opacity: 0, y: 18, filter: mist(8) }} animate={{ opacity: 0.88, y: 0, filter: mist(0) }} transition={{ duration: 0.9, delay: 0.28, ease: soft }} className="lede mt-[clamp(6px,1.6svh,16px)] max-w-[25em] max-[899px]:mx-auto min-[900px]:text-[clamp(18px,1.5vw,21px)]">{piece.line}</motion.p>
    </>
  )
}

const Flat = () => (
  <section id="learn" className="relative py-16">
    <div className="wrap">
      <Reveal><TextReveal as="h2" whileInView text="See how *it *works." className="display text-[clamp(38px,min(4.6vw,60px),60px)]" /></Reveal>
      <div className="mt-9 grid gap-10 min-[640px]:grid-cols-2">
        {steps.map((s) => <Reveal key={s.name} y={24}>
          <div inert aria-hidden data-front="true" className="stage relative isolate overflow-hidden px-2.5 pb-5 pt-3" style={{ fontFamily: "var(--font-app)" }}><Picture piece={s} t={s.length} /></div>
          <h3 className="mt-4 px-1 text-[21px] font-semibold tracking-[-0.02em]">{s.name.replaceAll("*", "")}</h3><p className="mt-1 px-1 text-[16px] leading-snug text-ink/80">{s.line}</p>
        </Reveal>)}
      </div>
    </div>
  </section>
)

import { useRef, useState, type ReactNode } from "react"
import { AnimatePresence, motion, useMotionValueEvent } from "motion/react"
import { StackedCards } from "@/components/easyui/StackedCards"
import { page } from "@/page"
import { usePart, useScene } from "@/scroll"
import { Pin, Share } from "lucide-react"
import { Asking, Beats, Done, Grip, Head } from "@/ui/Pill"
import { Pointer } from "@/ui/Pointer"
import { drawings, follow, pathOf } from "@/drawings"
import { clamp, still, useWidth } from "@/platform"

const slow = { type: "spring", stiffness: 90, damping: 22, mass: 1 } as const

const Reply = ({ mark = <Done />, title = "Done", children }: { mark?: ReactNode; title?: string; children?: ReactNode }) => (
  <div className="pill relative w-full max-w-[340px]"><Grip /><Head mark={mark} title={title} />{children && <p className="px-4 pb-3.5 text-[15px] leading-snug">{children}</p>}</div>
)
const castle = follow(drawings.castle).map(pathOf)

const asks: { say: string; show: ReactNode }[] = [
  { say: "Open Safari, then YouTube.", show: <><img src="/icons/safari.png" alt="Safari" className="size-32 drop-shadow-[0_18px_26px_rgb(3_19_47/0.4)]" /><Reply>Opened YouTube in Safari.</Reply></> },
  { say: "What is this button?", show: (
    <>
      <div className="relative rounded-2xl bg-white p-3 shadow-[0_24px_50px_-16px_rgb(3_19_47/0.55)]">
        <span className="grid size-20 place-items-center rounded-xl bg-black/[0.06] text-ink outline outline-[3px] outline-offset-4 outline-[#0a6fe0]"><Share size={34} strokeWidth={2} /></span>
        <span className="absolute left-[62px] top-[62px]"><Pointer size={28} /></span>
      </div>
      <Reply>That’s Share. It sends the page to another app or person.</Reply>
    </>
  ) },
  { say: "Draw a castle and keep adding detail until I stop you.", show: (
    <>
      <svg viewBox="0 0 100 100" className="w-52 rounded-2xl bg-white p-5 shadow-[0_24px_50px_-16px_rgb(3_19_47/0.55)]" fill="none" stroke="#0b3fae" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" role="img" aria-label="A line drawing of a castle">
        {castle.map((d, i) => <motion.path key={i} d={d} initial={still ? false : { pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ pathLength: { delay: 0.2 + i * 0.32, duration: 0.42, ease: "easeInOut" }, opacity: { delay: 0.2 + i * 0.32, duration: 0.01 } }} />)}
      </svg>
      <Reply mark={<Beats />} title="Working…" />
    </>
  ) },
  { say: "Find me a quiet walk near a station.", show: <Reply title="Last reply">I found three that start at a station. The shortest is a flat loop by the river, about an hour. Say “open” and I’ll bring up the page I read.</Reply> },
  { say: "Remember that I like short answers.", show: <><Pin aria-hidden size={92} strokeWidth={1.4} fill="currentColor" className="rotate-[24deg] text-white drop-shadow-[0_16px_22px_rgb(3_19_47/0.4)]" /><Reply>Saved. You can change it or remove it in Memory.</Reply></> },
  { say: "Run Morning.", show: <><div className="flex gap-5"><img src="/icons/calendar.png" alt="Calendar" className="size-24 drop-shadow-[0_14px_20px_rgb(3_19_47/0.4)]" /><img src="/icons/messages.png" alt="Messages" className="size-24 drop-shadow-[0_14px_20px_rgb(3_19_47/0.4)]" /></div><Reply>Opened Calendar and Messages.</Reply></> },
]

/** A sheet that opens over the page. Each phrase gets its own stretch of scrolling. */
export function Say() {
  const [on, setOn] = useState(0)
  const wide = useWidth() >= 1024
  const ref = useRef<HTMLElement>(null)
  const p = useScene(ref)
  const arrive = useScene(ref, ["start end", "start start"])
  const clipPath = usePart(arrive, [0, 1], ["inset(0% 9% 0% 9% round 72px)", "inset(0% 0% 0% 0% round 0px)"])
  const drift = usePart(p, [0, 1], [24, -24])
  useMotionValueEvent(p, "change", (v) => { if (!still) setOn(Math.min(asks.length - 1, Math.floor(clamp(v, 0, 0.999) * asks.length))) })
  const pick = (i: number) => {
    if (still) return setOn(i)
    const el = ref.current!
    page.scrollTo?.(el.getBoundingClientRect().top + scrollY + ((i + 0.5) / asks.length) * (el.offsetHeight - innerHeight), { duration: 1.1 })
  }
  return (
    <motion.section ref={ref} id="say" style={{ clipPath }} className="relative h-[460svh] bg-ice text-ink motion-reduce:h-auto">
      <div className="sticky top-0 flex min-h-svh items-center py-20">
        <div className="wrap grid gap-6 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div className="flex flex-col justify-center">
            <h2 className="display max-w-[12ch] text-[clamp(38px,5vw,72px)]">Ask in your own words.</h2>
            {wide || still ? (
              <motion.div style={{ y: drift }} role="tablist" aria-label="Things to ask" aria-orientation="vertical" className="mt-9 flex flex-col items-start">
                {asks.map((a, i) => (
                  <button key={a.say} type="button" role="tab" id={`ask-${i}`} aria-selected={on === i} aria-controls="answer" tabIndex={on === i ? 0 : -1} onClick={() => pick(i)}
                    onKeyDown={(e) => {
                      const step = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0
                      if (!step) return
                      e.preventDefault()
                      const next = (i + step + asks.length) % asks.length
                      pick(next)
                      document.getElementById(`ask-${next}`)?.focus({ preventScroll: true })
                    }}
                    className="display w-full origin-left py-[9px] text-left text-[clamp(20px,2.2vw,31px)] !leading-[1.14] transition-[color,font-variation-settings,transform] duration-700 ease-out hover:text-ink"
                    style={{ color: on === i ? "#0a4fc4" : "rgb(3 19 47 / .58)", fontVariationSettings: on === i ? '"slnt" -9' : '"slnt" 0', transform: on === i ? "translateX(14px)" : "none" }}>
                    {a.say}
                  </button>
                ))}
              </motion.div>
            ) : (
              <div className="mt-5 grid min-h-[3.5em] text-[25px]">
                <AnimatePresence initial={false}>
                  <motion.p key={on} className="display col-start-1 row-start-1 !leading-[1.14] text-[#0a4fc4]" style={{ fontVariationSettings: '"slnt" -9' }} initial={{ opacity: 0, x: -24, filter: "blur(6px)" }} animate={{ opacity: 1, x: 0, filter: "blur(0px)" }} exit={{ opacity: 0, x: 24, filter: "blur(6px)" }} transition={slow}>{asks[on].say}</motion.p>
                </AnimatePresence>
              </div>
            )}
          </div>
          <div id="answer" role="tabpanel" aria-label={asks[on].say} className="relative grid min-h-[min(430px,52svh)] overflow-hidden rounded-[28px] lg:min-h-[min(620px,74svh)]" style={{ background: "radial-gradient(70% 60% at 85% 8%, var(--lit), transparent 70%), radial-gradient(90% 70% at 10% 100%, var(--lit), transparent 60%), linear-gradient(150deg, var(--mid), var(--deep))" }}>
            <AnimatePresence initial={false}>
              <motion.div key={on} className="col-start-1 row-start-1 flex flex-col items-center justify-center gap-9 p-6 text-white" initial={still ? { opacity: 0 } : { opacity: 0, x: -70, scale: 0.94, filter: "blur(12px)" }} animate={{ opacity: 1, x: 0, scale: 1, filter: "blur(0px)" }} exit={still ? { opacity: 0 } : { opacity: 0, x: 70, scale: 0.96, filter: "blur(12px)" }} transition={slow}>
                {asks[on].show}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.section>
  )
}

const Question = ({ children, yes }: { children: string; yes: string }) => (
  <div aria-hidden className="pill relative w-full max-w-[350px]"><Grip /><Head mark={<Asking />} title="Needs approval" />
    <div className="px-4 pb-3.5 pt-0.5"><p className="text-[15px] font-medium">{children}</p><div className="mt-3 flex justify-end gap-2"><span className="choice grid place-items-center bg-white/12">Deny</span><span className="choice grid place-items-center bg-send">{yes}</span></div></div>
  </div>
)
const lit = "bg-[radial-gradient(80%_70%_at_85%_10%,var(--lit),transparent_70%),linear-gradient(150deg,var(--mid),var(--deep))]"

/** What it won't do without you. */
export function Asks() {
  const ref = useRef<HTMLElement>(null)
  const p = useScene(ref, ["start end", "start 0.25"])
  return (
    <section ref={ref} id="asks" className="relative pt-[18vh]">
      <div className="wrap">
        <motion.h2 style={{ x: usePart(p, [0.2, 1], [-130, 0]), opacity: usePart(p, [0.2, 0.8], [0, 1]) }} className="display max-w-[14ch] text-[clamp(40px,6.2vw,94px)]">It asks before anything you can’t take back.</motion.h2>
        <StackedCards className="mt-[12vh]" cards={[
          { id: "send", title: "Send, post or submit", description: "It asks the first time in each app. Choose Always allow, and it won’t ask there again.", className: "bg-white text-ink", visual: <><i className={`absolute inset-0 ${lit}`} /><Question yes="Always allow">Send in Messages?</Question></> },
          { id: "delete", title: "Delete or pay", description: "It asks once for every task, even if you said yes last time.", className: "bg-[#c9e6fb] text-ink", visual: <><i className={`absolute inset-0 ${lit}`} /><Question yes="Allow">Delete 4 files in Downloads?</Question></> },
          { id: "protect", title: "Uninstall, or turn off protection", description: "It asks every single time. It never reads password fields either, and when it can’t tell whether something worked, it says so.", className: "bg-ink text-white", visual: <><i className={`absolute inset-0 ${lit}`} /><Question yes="Allow">Uninstall Paint Studio?</Question></> },
        ]} />
      </div>
    </section>
  )
}

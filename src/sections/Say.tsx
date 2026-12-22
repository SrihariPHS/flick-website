import { useState, type ReactNode } from "react"
import { AnimatePresence, motion } from "motion/react"
import { Pin, Share } from "lucide-react"
import { Asking, Beats, Done, Grip, Head } from "@/ui/Pill"
import { Pointer } from "@/ui/Pointer"
import { drawings, follow, pathOf } from "@/drawings"
import { still } from "@/platform"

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

export function Say() {
  const [on, setOn] = useState(0)
  return (
    <section id="say" className="relative bg-ice py-[13vh] text-ink">
      <div className="wrap">
        <h2 className="display max-w-[15ch] text-[clamp(38px,5.2vw,76px)]">Ask in your own words.</h2>
        <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div role="tablist" aria-label="Things to ask" aria-orientation="vertical" className="flex flex-col items-start lg:order-none">
            {asks.map((a, i) => (
              <button key={a.say} type="button" role="tab" id={`ask-${i}`} aria-selected={on === i} aria-controls="answer" tabIndex={on === i ? 0 : -1}
                onClick={() => setOn(i)} onPointerEnter={(e) => e.pointerType === "mouse" && setOn(i)}
                onKeyDown={(e) => {
                  const step = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0
                  if (!step) return
                  e.preventDefault()
                  const next = (i + step + asks.length) % asks.length
                  setOn(next)
                  document.getElementById(`ask-${next}`)?.focus()
                }}
                className="display w-full py-3 text-left text-[clamp(23px,2.5vw,36px)] !leading-[1.12] transition-[color,font-variation-settings] duration-300 hover:text-ink"
                style={{ color: on === i ? "#0a4fc4" : "rgb(3 19 47 / .56)", fontVariationSettings: on === i ? '"slnt" -8' : '"slnt" 0' }}>
                {a.say}
              </button>
            ))}
          </div>
          <div id="answer" role="tabpanel" aria-labelledby={`ask-${on}`} className="relative grid min-h-[430px] overflow-hidden rounded-[28px] lg:min-h-[520px]" style={{ background: "radial-gradient(70% 60% at 85% 8%, var(--lit), transparent 70%), radial-gradient(90% 70% at 10% 100%, var(--lit), transparent 60%), linear-gradient(150deg, var(--mid), var(--deep))" }}>
            <AnimatePresence initial={false}>
              <motion.div key={on} className="col-start-1 row-start-1 flex flex-col items-center justify-center gap-9 p-6 text-white" initial={still ? { opacity: 0 } : { opacity: 0, x: -34, skewX: 6, filter: "blur(8px)" }} animate={{ opacity: 1, x: 0, skewX: 0, filter: "blur(0px)" }} exit={still ? { opacity: 0 } : { opacity: 0, x: 34, filter: "blur(8px)" }} transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}>
                {asks[on].show}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}

const rules: [string, string][] = [
  ["Send, post or submit", "The first time in each app. You can choose Always allow."],
  ["Delete or pay", "Once for every task, even if you said yes last time."],
  ["Uninstall, or turn off protection", "Every single time."],
]
/** What it won't do without you. */
export function Asks() {
  return (
    <section id="asks" className="py-[15vh]">
      <div className="wrap grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16">
        <div>
          <h2 className="display text-[clamp(38px,5.2vw,76px)]">It asks before anything you can’t take back.</h2>
          <div className="pill relative mt-10 w-full max-w-[408px]" aria-hidden><Grip /><Head mark={<Asking />} title="Needs approval" />
            <div className="px-4 pb-3.5 pt-0.5"><p className="text-[15px] font-medium">Delete 4 files in Downloads?</p><div className="mt-3 flex justify-end gap-2"><span className="choice grid place-items-center bg-white/12">Deny</span><span className="choice grid place-items-center bg-send">Allow</span></div></div>
          </div>
        </div>
        <dl className="self-end">
          {rules.map(([what, when]) => (
            <div key={what} className="border-t border-white/25 py-6">
              <dt className="text-[clamp(20px,1.9vw,27px)] font-medium tracking-[-0.02em]">{what}</dt>
              <dd className="mt-1.5 text-[16px] leading-relaxed text-white/90">{when}</dd>
            </div>
          ))}
          <p className="border-t border-white/25 pt-6 text-[16px] leading-relaxed text-white/90">It never reads password fields. When it can’t tell whether something worked, it says so.</p>
        </dl>
      </div>
    </section>
  )
}

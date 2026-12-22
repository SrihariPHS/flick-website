import { useState, type ReactNode } from "react"
import { DynamicIsland, DynamicIslandView } from "@/components/motion/dynamic-island"
import { motion } from "motion/react"
import { AnimatedTabs } from "@/components/easyui/AnimatedTabs"
import { ChevronLeft, ChevronRight, ChevronUp, Mic, Pause, Pin, Plus, RotateCw, Share, Square, X } from "lucide-react"
import { Beats, Done, Grip, Head } from "@/ui/Pill"
import { Scene } from "@/ui/Scene"
import { drawings, follow, pathOf } from "@/drawings"
import { still } from "@/platform"

/** A short answer sits in the row you type in; a longer one opens the pill, as in the app. */
const Reply = ({ mark = <Done />, title = "Done", asked, brief, children }: { mark?: ReactNode; title?: string; asked?: string; brief?: boolean; children?: ReactNode }) => (
  <div className="pill relative max-w-[calc(100vw-124px)] min-[1000px]:!w-[380px]"><Grip />
    {!brief && <><Head mark={mark} title={title} note={asked}>{children ? <span aria-hidden className="key"><ChevronUp size={16} strokeWidth={2.6} /></span> : <><span aria-hidden className="key"><Pause size={15} fill="currentColor" strokeWidth={0} /></span><span aria-hidden className="key"><Square size={12} fill="currentColor" strokeWidth={0} /></span></>}</Head>
      {children && <><p className="px-4 pb-3.5 pt-0.5 text-[15px] leading-[1.42]">{children}</p><i className="mx-3.5 block h-px bg-ink/10" /></>}</>}
    {(brief || children) && <div aria-hidden className="flex h-12 items-center gap-1 px-2 text-[15px]"><span className="key">{brief ? mark : <Plus size={18} strokeWidth={2.4} />}</span><span className={`flex-1 truncate px-1 ${brief ? "font-medium" : "text-ink/60"}`}>{brief ? children : "Ask a follow-up…"}</span><span className="key"><Mic size={16} fill="currentColor" strokeWidth={2} /></span><span className="key"><X size={16} strokeWidth={2.6} /></span></div>}
  </div>
)
const Icon = ({ name }: { name: string }) => <img src={`/icons/${name.toLowerCase()}.png`} alt={name} className="size-24" />
const castle = follow(drawings.castle).map(pathOf)

const asks: { say: string; show: ReactNode }[] = [
  { say: "Open Safari, then YouTube.", show: <><Icon name="Safari" /><Reply brief>Opened YouTube.</Reply></> },
  { say: "What is this button?", show: (
    <>
      <div className="knob flex items-center gap-1.5 rounded-full p-2 text-ink/75">
        {[ChevronLeft, ChevronRight, RotateCw].map((I, i) => <span key={i} className="grid size-11 place-items-center"><I size={20} strokeWidth={2.1} /></span>)}
        <span className="aim grid size-11 place-items-center rounded-full bg-white/70 text-ink"><Share size={20} strokeWidth={2.1} /></span>
        <span className="grid size-11 place-items-center"><Plus size={21} strokeWidth={2.1} /></span>
      </div>
      <Reply asked="What is this button?">That’s Share. It sends the page to another app or person.</Reply>
    </>
  ) },
  { say: "Draw a castle until I stop you.", show: (
    <>
      <svg viewBox="0 0 100 100" className="well w-52 rounded-[14px] p-6" fill="none" stroke="#0b6bf2" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" role="img" aria-label="A line drawing of a castle">
        {castle.map((d, i) => <motion.path key={i} d={d} initial={still ? false : { pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ pathLength: { delay: 0.5 + i * 0.6, duration: 0.8, ease: "easeInOut" }, opacity: { delay: 0.5 + i * 0.6, duration: 0.01 } }} />)}
      </svg>
      <Reply mark={<Beats />} title="Working…" />
    </>
  ) },
  { say: "Find a quiet walk near a station.", show: <Reply title="Last reply" asked="Find a quiet walk near a station">I found three that start at a station. The shortest is a flat loop by the river, about an hour. Shall I open it?</Reply> },
  { say: "Remember that I like short answers.", show: <><Pin aria-hidden size={72} strokeWidth={1.2} fill="currentColor" className="rotate-[24deg] text-blue" /><Reply brief>Saved. I’ll keep it short.</Reply></> },
]

export function Say() {
  const [on, setOn] = useState("0")
  return (
    <section id="say" className="relative isolate py-[15vh]">
      <Scene />
      <div className="wrap grid items-center gap-10 min-[1000px]:grid-cols-[0.82fr_1fr] min-[1000px]:gap-16">
        <div>
          <h2 className="display text-[clamp(42px,5.4vw,78px)]">Ask in your own words.</h2>
          <AnimatedTabs variant="glass" className="mt-9 max-w-[460px]" activeTab={on} onChange={setOn} renderContent={false} panelId="answer" tabs={asks.map((a, i) => ({ id: String(i), label: a.say }))} />
        </div>
        {/* One piece of glass. It changes shape to fit each answer. */}
        <div id="answer" role="tabpanel" aria-live="polite" data-wall="0.62 0.62 0.62" className="stage relative grid min-h-[540px] place-items-center rounded-[20px]">
          
            <DynamicIsland view={on} glass className="glass !rounded-[20px] !bg-transparent !text-ink !shadow-none">
              {asks.map((a, i) => <DynamicIslandView key={a.say} id={String(i)} className="p-6"><div className="flex flex-col items-center gap-6">{a.show}</div></DynamicIslandView>)}
            </DynamicIsland>
        </div>
      </div>
    </section>
  )
}

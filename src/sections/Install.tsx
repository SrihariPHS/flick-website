import { useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { Bug, Lightbulb } from "lucide-react"
import { BouncyAccordion } from "@/components/motion/bouncy-accordion"
import { ExpandingArrowButton } from "@/components/motion/expanding-arrow-button"
import { Input } from "@/components/motion/input"
import { TiltCard } from "@/components/motion/tilt-card"
import { CopyButton } from "@/components/motion/copy-button"
import { TextReveal } from "@/components/motion/text-reveal"
import { mine, others } from "@/page"
import { enter, still } from "@/platform"
import { Segments } from "@/ui/Controls"
import { Reveal } from "@/ui/Reveal"
import { Scene } from "@/ui/Scene"

const repo = "https://github.com/SrihariPHS/Flick"

function Line({ way, first }: { way: typeof mine; first?: boolean }) {
  return (
    <TiltCard max={5} glare={false} className="slab !overflow-visible !rounded-[36px] p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 px-3 pb-3 pt-1.5"><h3 className="text-[21px] font-semibold tracking-[-0.02em]">{way.name}</h3><p className="text-[15px] text-ink/75">{way.needs}</p></div>
      <div className="well flex items-center gap-2 rounded-full py-1.5 pl-5 pr-1.5">
        <code tabIndex={0} aria-label={`The line for ${way.name}`} className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[14px] [scrollbar-width:none]">{way.line}</code>
        <span data-guide={first ? "0.8 0.7" : undefined}><CopyButton value={way.line} showLabel aria-label={`Copy the line for ${way.name}`} className="tint h-11 shrink-0 !rounded-full border-0 px-4 text-[15px] font-semibold !text-ink" /></span>
      </div>
      <p className="px-3 pb-1.5 pt-3 text-[15px] text-ink/75">Open {way.app}, paste the line and press {enter}.</p>
    </TiltCard>
  )
}

export function Install() {
  return (
    <section id="install" className="fit relative isolate">
      <Scene />
      <div data-wall="0.5 0.44 0.8" className="stage absolute inset-2 -z-20 md:inset-2.5" />
      <div className="wrap max-w-[760px]">
        <Reveal className="text-center"><img src="/flick.svg" alt="" width={104} height={104} className="mx-auto size-[clamp(72px,12svh,104px)]" />
          <TextReveal as="h2" whileInView text="Get Flick." className="display mt-2 text-[clamp(44px,min(6.4vw,10svh),88px)]" />
          <p className="lede mx-auto mt-3 max-w-[30em] !text-ink/80">It’s free. Copy one line and you’re nearly there.</p></Reveal>
        <div className="mt-[clamp(18px,4svh,40px)] flex flex-col gap-4">{[mine, others].map((w, i) => <Reveal key={w.name} delay={0.08 * i}><Line way={w} first={!i} /></Reveal>)}</div>
      </div>
    </section>
  )
}

const questions: [string, string][] = [
  ["What do I need?", "A Codex or Claude account, which is what Flick thinks with. On a Mac you also need the Codex command line tool, even if you use Claude."],
  ["How long does it take to set up?", "A few minutes on a Mac, with up to about 1 GB to download. It’s quicker on Windows. Paste the same line again whenever you want the newest version."],
  ["Will it do things without asking?", "It asks before it sends a message, deletes something or pays. You can let it use an app without asking each time, and take that back in Settings."],
  ["What does it send, and where?", "Your words, and what’s in the window it’s using, go to the account you chose. It never reads password boxes. On a Mac your voice is turned into words on the Mac itself. On Windows you choose between Microsoft’s online service and your PC."],
  ["Does it always get it right?", "No. It’s early, and it can mishear you or miss a step. Start with things you can undo, and check the result."],
  ["Can it do two things at once?", "Not yet. It does one job at a time, and you can keep working while it does."],
  ["What does it cost?", "Flick is free. If your Codex or Claude account is a paid one, you still pay for that."],
]
export function Questions() {
  return (
    <section id="questions" className="fit relative isolate">
      <Scene />
      <div className="wrap grid items-center gap-7 min-[1000px]:grid-cols-[0.6fr_1.2fr] min-[1000px]:gap-16">
        <Reveal><h2 className="display text-[clamp(38px,min(4.6vw,7.4svh),64px)]"><span data-guide="1.05 0.62">Questions</span></h2><p className="lede mt-3 max-w-[20em] !text-ink/80">Something else? Ask on GitHub, just below.</p></Reveal>
        <Reveal delay={0.08} y={30}><BouncyAccordion defaultValue="0" items={questions.map(([title, description], i) => ({ id: String(i), title, description }))} classNames={{ item: "!bg-[#d9f1fe]", trigger: "min-h-[clamp(54px,7.6svh,64px)] px-7", title: "text-[17.5px] font-semibold tracking-[-0.015em] whitespace-normal", content: "", description: "max-w-[40em] px-2 text-[16px] leading-[1.5] text-ink/80" }} /></Reveal>
      </div>
    </section>
  )
}

const kinds = {
  "Report a bug": { icon: Bug, label: "bug", title: "What went wrong?", eg: "It opened the wrong app", more: "What did you ask, and what happened instead?" },
  "Suggest something": { icon: Lightbulb, label: "enhancement", title: "What should Flick do?", eg: "Two things at once", more: "How would you use it?" },
} as const
/** Opens a filled-in issue on GitHub. Nothing leaves this page until it is posted there. */
export function Report() {
  const [kind, setKind] = useState<keyof typeof kinds>("Report a bug")
  const [title, setTitle] = useState("")
  const [more, setMore] = useState("")
  const [on, setOn] = useState(mine.name)
  const k = kinds[kind]
  const ok = title.trim().length > 2
  const link = `${repo}/issues/new?${new URLSearchParams({ labels: k.label, title: title.trim(), body: `${more.trim()}\n\nComputer: ${on}` })}`
  const field = "w-full rounded-[22px] bg-signal/[0.09] px-4 text-[16px] placeholder:text-ink/55"
  return (
    <section id="report" className="relative isolate flex min-h-[min(100svh,900px)] flex-col">
      <Scene />
      <div className="wrap my-auto grid items-center gap-8 py-14 min-[1000px]:grid-cols-[0.8fr_1fr] min-[1000px]:gap-16">
        <Reveal><TextReveal as="h2" whileInView text="Help make it better." className="display text-[clamp(38px,min(4.6vw,7.4svh),64px)]" />
          <p className="lede mt-4 max-w-[26em] !text-ink/80">Say what broke, or what you wish it did. This fills in a post on GitHub for you to check and send. Anyone can read it there, so leave out anything private.</p>
          <p className="mt-5 text-[16px]"><a className="link inline-flex min-h-11 items-center" href={`${repo}/issues`}>See what others have said</a></p></Reveal>
        <Reveal delay={0.08} y={30} className="relative">
          <div data-wall="0.62 0.5 0.6" className="stage absolute -inset-y-10 -right-8 left-10 -z-10 max-[1260px]:-inset-4" />
          <form className="slab flex flex-col gap-4 rounded-[36px] p-5 md:p-7" onSubmit={(e) => { e.preventDefault(); if (ok) open(link, "_blank", "noopener") }}>
            <Segments big label="What is it?" value={kind} of={Object.keys(kinds) as (keyof typeof kinds)[]} onChange={setKind} />
            <div className="text-[15px] font-semibold"><label htmlFor="report-title"><Swap>{k.title}</Swap></label><Input id="report-title" value={title} onChange={setTitle} placeholder={k.eg} maxLength={120} required className="mt-2" classNames={{ field: "h-12 border-0 bg-signal/10", input: "px-4 font-normal placeholder:text-ink/60" }} /></div>
            <label className="block text-[15px] font-semibold"><Swap>{k.more}</Swap><textarea value={more} onChange={(e) => setMore(e.target.value)} rows={3} maxLength={1500} className={`${field} mt-2 resize-none py-3 font-normal`} /></label>
            <div className="flex flex-wrap items-center justify-between gap-3"><Segments label="Your computer" value={on} of={["Mac", "Windows"]} onChange={setOn} />
              <span data-guide="0.9 0.8"><ExpandingArrowButton type="submit" disabled={!ok} className="!h-14 !min-w-64 !bg-ink disabled:!bg-[#4f7d95] disabled:!opacity-100 transition-colors duration-300" accentClassName="!bg-blue !text-ink" labelClassName="!text-white !text-[16px] !font-semibold">Continue on GitHub</ExpandingArrowButton></span></div>
          </form>
        </Reveal>
      </div>
      <footer className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-1 pb-[max(20px,env(safe-area-inset-bottom))] pt-4 text-[15px] text-ink/80">
        <p>Made by one person. Early, and getting better.</p>
        <nav aria-label="Elsewhere" className="flex flex-wrap gap-x-7">{[["Code on GitHub", repo], ["Nook", "https://nook.inkwork.studio"]].map(([n, h]) => <a key={n} href={h} className="link inline-flex min-h-11 items-center">{n}</a>)}</nav>
      </footer>
    </section>
  )
}
const Swap = ({ children }: { children: string }) => <span className="grid *:col-start-1 *:row-start-1"><AnimatePresence initial={false}><motion.span key={children} initial={still ? { opacity: 0 } : { opacity: 0, y: 6, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={{ duration: 0.35 }}>{children}</motion.span></AnimatePresence></span>

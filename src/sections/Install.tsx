import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion, useInView } from "motion/react"
import { ArrowUpRight, Bug, Lightbulb } from "lucide-react"
import { PressButton } from "@/components/easyui/PressButton"
import { BouncyAccordion } from "@/components/motion/bouncy-accordion"
import { Input } from "@/components/motion/input"
import { CopyButton } from "@/components/motion/copy-button"
import { TextReveal } from "@/components/motion/text-reveal"
import { mine, others } from "@/page"
import { still } from "@/platform"
import { Segments } from "@/ui/Controls"
import { Hills } from "@/ui/Hills"
import { Reveal } from "@/ui/Reveal"

/** The icon, pressing: rings go out from it, as they do where Flick clicks. */
function Click() {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref)
  return <div ref={ref} className="relative mx-auto grid size-[clamp(72px,12svh,104px)] place-items-center">{!still && seen && [0, 1, 2].map((i) => <i key={i} className="ring absolute inset-0 rounded-full border-2 border-[#8edcff]" style={{ animationDelay: `${i * 1.2}s` }} />)}<img src="flick.svg" alt="" width={104} height={104} className={`relative size-full ${seen ? "tap" : ""}`} /></div>
}

const repo = "https://github.com/SrihariPHS/Flick"

/** One card for both computers, starting on the one you are using. */
export function Install() {
  const [name, setName] = useState(mine.name)
  const way = name === mine.name ? mine : others
  const steps = [`Open ${way.app}`, "Paste the line", `Press ${way.name === "Windows" ? "Enter" : "Return"}`]
  return (
    <section id="install" className="fit relative isolate">
      <div className="stage deep absolute inset-2 -z-20 md:inset-2.5"><Hills /></div>
      <div className="wrap max-w-[720px]">
        <Reveal className="text-center"><Click />
          <TextReveal as="h2" whileInView text="Get Flick." className="display mt-2 text-white text-[clamp(44px,min(6.4vw,10svh),88px)]" />
          <p className="lede mx-auto mt-3 max-w-[30em] !text-white/90">It’s free. Copy one line and you’re nearly there.</p></Reveal>
        <Reveal delay={0.08} y={30} className="mt-[clamp(18px,4svh,40px)]">
          <div className="slab rounded-[28px] p-4 md:p-5">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2"><Segments label="Your computer" value={name} of={["Mac", "Windows"]} onChange={setName} /><p className="px-2 text-[15px] text-ink/75"><Swap>{way.needs}</Swap></p></div>
            <div className="well mt-4 flex items-center gap-2 rounded-full py-1.5 pl-5 pr-1.5">
              <code tabIndex={0} aria-label={`The line for ${way.name}`} className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[14px] [scrollbar-width:none]"><Swap>{way.line}</Swap></code>
              <CopyButton key={way.name} value={way.line} showLabel aria-label={`Copy the line for ${way.name}`} className="tint h-11 shrink-0 !rounded-full border-0 px-4 text-[15px] font-semibold !text-ink" />
            </div>
            <Order steps={steps} />
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/** The three steps, pointing at each in turn. */
function Order({ steps }: { steps: string[] }) {
  const ref = useRef<HTMLOListElement>(null)
  const seen = useInView(ref)
  const [on, setOn] = useState(0)
  useEffect(() => { if (still || !seen) return; const t = setInterval(() => setOn((n) => (n + 1) % 3), 1800); return () => clearInterval(t) }, [seen])
  return (
    <ol ref={ref} className="mt-4 grid gap-x-3 gap-y-2.5 px-2 pb-1 text-[15px] font-medium sm:grid-cols-3">
      {steps.map((t, i) => <li key={i} className="flex items-center gap-2.5"><span className="relative grid size-6 shrink-0 place-items-center rounded-full bg-blue/30 text-[13px] font-semibold tabular-nums">{i === on && !still && <motion.i layoutId="order" transition={{ type: "spring", visualDuration: 0.7, bounce: 0.12 }} className="absolute inset-0 rounded-full bg-blue" />}<span className="relative">{i + 1}</span></span><Swap>{t}</Swap></li>)}
    </ol>
  )
}

const questions: [string, string][] = [
  ["What do I need?", "A Codex or Claude account, which is what Flick thinks with. On a Mac you also need the Codex command line tool, even if you use Claude."],
  ["How long does it take to set up?", "A few minutes on a Mac, with up to about 1 GB to download. It’s quicker on Windows. Paste the same line again whenever you want the newest version."],
  ["Will it do things without asking?", "It asks before it sends a message, deletes something or pays. In Settings you choose which apps it can use, what it remembers and when it has to ask."],
  ["What does it send, and where?", "Your words, and what’s in the window it’s using, go to the account you chose. It never reads password boxes. On a Mac your voice is turned into words on the Mac itself. On Windows you choose between Microsoft’s online service and your PC."],
  ["Does it always get it right?", "No. It’s early, and it can mishear you or miss a step. Start with things you can undo, and check the result."],
  ["What does it cost?", "Flick is free. If your Codex or Claude account is a paid one, you still pay for that."],
]
export function Questions() {
  return (
    <section id="questions" className="fit relative isolate">
      <div className="wrap grid items-center gap-7 min-[1000px]:grid-cols-[0.6fr_1.2fr] min-[1000px]:gap-16">
        <Reveal><h2 className="display text-[clamp(38px,min(4.6vw,7.4svh),64px)]"><span>Questions</span></h2><p className="lede mt-3 max-w-[20em] !text-ink/80">Something else? Ask on GitHub, just below.</p></Reveal>
        <Reveal delay={0.08} y={30} cascade><BouncyAccordion defaultValue="0" items={questions.map(([title, description], i) => ({ id: String(i), title, description }))} classNames={{ item: "!bg-[#e3f4fe]", trigger: "min-h-[clamp(54px,7.6svh,64px)] px-7", title: "text-[17.5px] font-semibold tracking-[-0.015em] whitespace-normal", content: "", description: "max-w-[40em] px-2 text-[16px] leading-[1.5] text-ink/80" }} /></Reveal>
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
  const field = "w-full rounded-[14px] bg-white px-4 text-[16px] placeholder:text-ink/55"
  return (
    <section id="report" className="relative isolate flex min-h-[min(100svh,900px)] flex-col">
      <Hills bare className="-z-10 opacity-50" />
      <div className="wrap my-auto grid items-center gap-8 py-14 min-[1000px]:grid-cols-[0.8fr_1fr] min-[1000px]:gap-16">
        <Reveal><TextReveal as="h2" whileInView text="Help make *it *better." className="display text-[clamp(38px,min(4.6vw,7.4svh),64px)]" />
          <p className="lede mt-4 max-w-[26em] !text-ink/80">Say what broke, or what you wish it did. This fills in a post on GitHub for you to check and send. Anyone can read it there, so leave out anything private.</p>
          <p className="mt-5 text-[16px]"><a className="link inline-flex min-h-11 items-center" href={`${repo}/issues`}>See what others have said</a></p></Reveal>
        <Reveal delay={0.08} y={30} cascade className="relative">
          <form className="flex flex-col gap-4 rounded-[28px] bg-[#e3f4fe] p-5 md:p-7" onSubmit={(e) => { e.preventDefault(); if (ok) open(link, "_blank", "noopener") }}>
            <Segments big label="What is it?" value={kind} of={Object.keys(kinds) as (keyof typeof kinds)[]} onChange={setKind} />
            <div className="text-[15px] font-semibold"><label htmlFor="report-title"><Swap>{k.title}</Swap></label><Input id="report-title" value={title} onChange={setTitle} placeholder={k.eg} maxLength={120} required className="mt-2" classNames={{ field: "h-12 border-0 bg-white", input: "px-4 font-normal placeholder:text-ink/60" }} /></div>
            <label className="block text-[15px] font-semibold"><Swap>{k.more}</Swap><textarea value={more} onChange={(e) => setMore(e.target.value)} rows={3} maxLength={1500} className={`${field} mt-2 resize-none py-3 font-normal`} /></label>
            <div className="flex flex-wrap items-center justify-between gap-3"><Segments label="Your computer" value={on} of={["Mac", "Windows"]} onChange={setOn} />
              <span><PressButton type="submit" disabled={!ok} className="solid h-12 rounded-full px-6 text-[16px] font-semibold !text-white disabled:!opacity-100 hover:opacity-100">Continue on GitHub<ArrowUpRight size={18} strokeWidth={2.2} /></PressButton></span></div>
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
